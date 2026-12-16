import { imageSize } from "image-size";
import mongoose from "mongoose";
import multer from "multer";
import { asyncRoute } from "./util.js";

// Raster images only: SVG can carry scripts, and these files are served from the admin's own origin.
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif" };
const MAX_BYTES = 4 * 1024 * 1024; // the website forwards /data-admin through Vercel, which caps request bodies at 4.5 MB

const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "images" });

export const uploadMiddleware = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_BYTES, files: 1 } }).single("file");

/** POST (admin): stores one image in MongoDB and returns { src, width, height } for the content forms. */
export const uploadImage = asyncRoute(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Choose an image file." });
  let size;
  try {
    size = imageSize(req.file.buffer); // reads the real file header, not the browser-supplied type
  } catch {
    size = null;
  }
  const mime = size && TYPES[size.type];
  if (!mime) return res.status(415).json({ error: "Upload a JPG, PNG, WebP, AVIF or GIF image." });

  const id = await new Promise((resolve, reject) => {
    const up = bucket().openUploadStream(req.file.originalname.slice(0, 200), {
      metadata: { contentType: mime, width: size.width, height: size.height, by: req.admin.email },
    });
    up.on("error", reject).on("finish", () => resolve(up.id));
    up.end(req.file.buffer);
  });
  res.status(201).json({ src: `/api/files/${id}`, width: size.width, height: size.height });
});

// ---- videos: up to 200 MB, so streamed straight into GridFS rather than held in memory ----
// (raoandsapru.com/data-admin goes from Caddy straight to this server: no 4.5 MB Vercel body limit on this route)
export const VIDEO_MAX = 200 * 1024 * 1024;
/** MP4 / MOV ("ftyp" box at byte 4) or WebM (EBML header), from the file's first bytes. */
export const videoMime = (b) =>
  b.length >= 12 && b.toString("latin1", 4, 8) === "ftyp"
    ? b.toString("latin1", 8, 10) === "qt"
      ? "video/quicktime"
      : "video/mp4"
    : b.length >= 4 && b.readUInt32BE(0) === 0x1a45dfa3
      ? "video/webm"
      : null;

/** POST (admin), raw file as the body: stores one video and returns { src } for the content forms. */
export const uploadVideo = asyncRoute(async (req, res) => {
  const declared = Number(req.get("content-length"));
  if (!declared) return res.status(411).json({ error: "Choose a video file." });
  if (declared > VIDEO_MAX) return res.status(413).json({ error: "Video is too large (max 200 MB). Please compress it and try again." });
  const name = String(req.get("x-file-name") ?? "video").replace(/[^\w .()-]/g, "_").slice(0, 200);
  let up = null;
  let head = Buffer.alloc(0);
  let size = 0;
  try {
    await new Promise((resolve, reject) => {
      let failed = false;
      const fail = (status, error) => {
        failed = true;
        reject(Object.assign(new Error(error), { status }));
      };
      req.on("data", (chunk) => {
        if (failed) return;
        size += chunk.length;
        if (size > VIDEO_MAX) return fail(413, "Video is too large (max 200 MB). Please compress it and try again.");
        if (!up) {
          head = Buffer.concat([head, chunk]);
          if (head.length < 12) return;
          const mime = videoMime(head);
          if (!mime) return fail(415, "Upload an MP4, MOV or WebM video.");
          up = bucket().openUploadStream(name, { metadata: { contentType: mime, kind: "video", by: req.admin.email } });
          up.on("error", (e) => fail(500, e.message));
          chunk = head;
        }
        if (!up.write(chunk)) {
          req.pause();
          up.once("drain", () => req.resume());
        }
      });
      req.on("end", () => {
        if (failed) return;
        if (!up) return fail(415, "Upload an MP4, MOV or WebM video.");
        up.end(() => resolve());
      });
      req.on("error", (e) => fail(400, e.message));
    });
  } catch (e) {
    if (up) await Promise.resolve(up.abort()).catch(() => {}); // drop the partly stored file
    req.resume();
    return res.status(e.status ?? 500).json({ error: e.status === 500 ? "Upload failed. Please try again." : e.message });
  }
  res.status(201).json({ src: `/api/files/${up.id}` });
});

/** GET (public): streams a stored image or video, with byte ranges (video seeking; Safari needs them to play). */
export const serveImage = asyncRoute(async (req, res) => {
  if (!/^[a-f0-9]{24}$/.test(req.params.id)) return res.status(404).end();
  const _id = new mongoose.Types.ObjectId(req.params.id);
  const file = await mongoose.connection.db.collection("images.files").findOne({ _id });
  if (!file) return res.status(404).end();
  res.set({
    "Content-Type": file.metadata?.contentType ?? "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable", // files never change once uploaded
    "Cross-Origin-Resource-Policy": "cross-origin", // the website (another origin) embeds these files
  });
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, file.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), file.length - 1) : file.length - 1;
    if (start > end || start >= file.length) return res.status(416).set("Content-Range", `bytes */${file.length}`).end();
    res.status(206).set({ "Content-Range": `bytes ${start}-${end}/${file.length}`, "Content-Length": String(end - start + 1) });
    return bucket().openDownloadStream(_id, { start, end: end + 1 }).on("error", () => res.end()).pipe(res);
  }
  res.set("Content-Length", String(file.length));
  bucket().openDownloadStream(_id).on("error", () => res.end()).pipe(res);
});
