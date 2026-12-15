import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { adminRoutes, siteUrl } from "./admin.js";
import { authRoutes } from "./auth.js";
import { ownerRoutes } from "./owner.js";
import { publicRoutes } from "./public.js";

export const BASE = "/data-admin";
const ADMIN_DIST = process.env.ADMIN_DIST ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../admin/dist");

export function createApp() {
  const app = express();
  app.set("trust proxy", 1); // behind one reverse proxy (Caddy) on the VPS
  app.use(
    helmet({
      contentSecurityPolicy: { directives: { "img-src": ["'self'", "data:", "blob:", "https://i.ytimg.com", siteUrl()] } },
      crossOriginResourcePolicy: { policy: "same-site" },
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  const api = express.Router();
  api.use("/auth", authRoutes);
  api.use("/admin", adminRoutes);
  api.use("/owner", ownerRoutes);
  api.use(publicRoutes);
  api.use((req, res) => res.status(404).json({ error: "Not found." }));
  app.use("/api", api); // the website's server calls these (content, leads, analytics, images)
  app.use(`${BASE}/api`, api); // the admin panel calls these

  // The admin panel lives at /data-admin (raoandsapru.com/data-admin is forwarded here by the website),
  // so the panel, its API and its session cookie share one origin. Never indexed by search engines.
  app.use(BASE, (req, res, next) => {
    res.set("X-Robots-Tag", "noindex, nofollow");
    next();
  });
  // redirect: false — no "/data-admin" → "/data-admin/" redirect (the website strips trailing slashes: a loop)
  app.use(BASE, express.static(ADMIN_DIST, { index: false, redirect: false, maxAge: "1h" }));
  app.get(`${BASE}{/*splat}`, (req, res, next) => res.sendFile(path.join(ADMIN_DIST, "index.html"), (err) => err && next()));
  app.get("/", (req, res) => res.redirect(BASE));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err?.code === "LIMIT_FILE_SIZE") return res.status(413).json({ error: "Image is too large (max 4 MB). Please resize it and try again." });
    if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid request." });
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  });
  return app;
}
