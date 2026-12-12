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

/** GET (public): streams a stored image. Files never change once uploaded, so they cache for a year. */
export const serveImage = asyncRoute(async (req, res) => {
  if (!/^[a-f0-9]{24}$/.test(req.params.id)) return res.status(404).end();
  const _id = new mongoose.Types.ObjectId(req.params.id);
  const file = await mongoose.connection.db.collection("images.files").findOne({ _id });
  if (!file) return res.status(404).end();
  res.set({
    "Content-Type": file.metadata?.contentType ?? "application/octet-stream",
    "Content-Length": String(file.length),
    "Cache-Control": "public, max-age=31536000, immutable",
    "Cross-Origin-Resource-Policy": "cross-origin", // the website (another origin) embeds these images
  });
  bucket().openDownloadStream(_id).on("error", () => res.end()).pipe(res);
});
