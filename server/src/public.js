import crypto from "node:crypto";
import { Router } from "express";
import { siteUrl } from "./admin.js";
import { contentTypes } from "./contentTypes.js";
import { serveImage } from "./files.js";
import { Hit, Item, Lead } from "./models.js";
import { getCredit } from "./owner.js";
import { asyncRoute, botName, isEmail, sameSecret } from "./util.js";

// Must match src/lib/enquiry.ts on the website.
export const enquiryTypes = [
  "Feature film / series production",
  "Music video",
  "TV commercial / ad film",
  "Corporate film",
  "Live event / multi-camera shoot",
  "Artist / talent",
  "General",
];

export const publicRoutes = Router();

publicRoutes.get("/health", (req, res) => res.json({ ok: true }));
publicRoutes.get("/files/:id", serveImage);

// Everything the website needs, grouped by type (lists in admin order; singletons as one object).
publicRoutes.get(
  "/content",
  asyncRoute(async (req, res) => {
    const items = await Item.find().sort({ order: 1, createdAt: 1 }).lean();
    const out = {};
    for (const [name, t] of Object.entries(contentTypes)) {
      const mine = items.filter((i) => i.type === name).map((i) => i.data);
      out[name] = t.singleton ? (mine[0] ?? null) : mine;
    }
    out.credit = await getCredit(); // the footer's "Designed by", set at /websitelinks
    res.set("Cache-Control", "no-store").json(out);
  }),
);

// The two write endpoints are called by the website's server only, with the shared site key.
const fromSite = (req, res, next) => (sameSecret(req.get("x-site-key"), process.env.SITE_API_KEY) ? next() : res.status(401).json({ error: "Unauthorized." }));
const s = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

publicRoutes.post(
  "/leads",
  fromSite,
  asyncRoute(async (req, res) => {
    const b = req.body ?? {};
    const lead = { name: s(b.name, 100), email: s(b.email, 200), phone: s(b.phone, 40), type: s(b.type, 100), message: s(b.message, 5000) };
    if (!lead.name || !isEmail(lead.email) || !lead.message || !enquiryTypes.includes(lead.type)) return res.status(422).json({ error: "Invalid enquiry." });
    await Lead.create(lead);
    res.status(201).json({ ok: true });
  }),
);

publicRoutes.post(
  "/track",
  fromSite,
  asyncRoute(async (req, res) => {
    const b = req.body ?? {};
    const path = s(b.path, 300);
    if (!path.startsWith("/")) return res.status(400).end();
    const ua = s(b.ua, 500);
    // anonymous visitor id: rotates daily, and the IP itself is never stored
    const visitor = crypto.createHash("sha256").update(`${new Date().toISOString().slice(0, 10)}|${s(b.ip, 64)}|${ua}|${process.env.JWT_SECRET}`).digest("hex").slice(0, 20);
    let referrer = "";
    try {
      referrer = b.referrer ? new URL(b.referrer).hostname : "";
    } catch {}
    // clicks between the site's own pages aren't referrals
    if (referrer && referrer === new URL(siteUrl()).hostname) referrer = "";
    await Hit.create({ path, bot: botName(ua), visitor, referrer, country: s(b.country, 4) });
    res.status(204).end();
  }),
);
