// Runs before every build (npm "prebuild"): fetches the content edited in the admin panel and writes
// src/data/cms.json, the snapshot the website falls back to when the API can't be reached while it runs.
// Without CMS_URL, or if the API can't be reached, the last pulled content is kept (on a fresh checkout: the
// admin's starting data, server/seed/content.json), so a local build never breaks.
import { readFileSync, writeFileSync } from "node:fs";

const OUT = new URL("../src/data/cms.json", import.meta.url);
const base = process.env.CMS_URL?.replace(/\/$/, "");
// where browsers reach uploaded images; differs from CMS_URL when the website fetches content over an internal
// address (e.g. http://api:4000 on the VPS → https://www.raoandsapru.com/data-admin)
const publicBase = (process.env.CMS_PUBLIC_URL || process.env.CMS_URL || "").replace(/\/$/, "");
// cms.json is generated (git-ignored): make sure it holds content
const keep = (why) => {
  // On the server build (CMS_STRICT=1, set in deploy/web.Dockerfile) falling back would silently publish old
  // content: fail instead, so the live site keeps its previous version and the deploy log shows why.
  if (process.env.CMS_STRICT && base) {
    console.error(`[cms] ${why}: refusing to build without the admin content (CMS_STRICT)`);
    process.exit(1);
  }
  let last = "";
  try {
    last = readFileSync(OUT, "utf8").trim();
  } catch {}
  if (!last || last === "{}") {
    writeFileSync(OUT, readFileSync(new URL("../server/seed/content.json", import.meta.url)));
    return done(`${why}: using the admin's starting data (server/seed/content.json)`);
  }
  done(`${why}: using the last pulled content`);
};
const done = (msg) => {
  console.log(`[cms] ${msg}`);
  process.exit(0);
};
if (!base) keep("CMS_URL not set");

let content;
try {
  const res = await fetch(`${base}/api/content`, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  content = await res.json();
  if (!content || typeof content !== "object" || !Array.isArray(content.talent)) throw new Error("unexpected response");
} catch (e) {
  keep(`could not reach ${base} (${e.message})`);
}

// Uploaded images live on the API server: make their paths absolute for the website.
const abs = (v) =>
  Array.isArray(v) ? v.map(abs)
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "src" && typeof x === "string" && x.startsWith("/api/files/") ? publicBase + x : abs(x)]))
  : v;
content = abs(content);
// fields the site's types require
content.projects = content.projects?.map((p) => ({ gallery: [], credits: [], ...p }));
content.talent = content.talent?.map((t) => ({ instagram: "", ...t }));

const next = JSON.stringify(content, null, 1);
const prev = (() => {
  try {
    return readFileSync(OUT, "utf8");
  } catch {
    return "";
  }
})();
writeFileSync(OUT, next);
console.log(`[cms] ${prev === next ? "unchanged" : "updated"}: ${Object.entries(content).map(([k, v]) => `${k} ${Array.isArray(v) ? v.length : v ? 1 : 0}`).join(", ")}`);
