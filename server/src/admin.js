import { readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { Router } from "express";
import mongoose from "mongoose";
import { checkPassword, publicAdmin, requireAdmin, requireFullAdmin } from "./auth.js";
import { clean, contentTypes, sections } from "./contentTypes.js";
import { uploadImage, uploadMiddleware, uploadVideo } from "./files.js";
import { gaConfigured, gaSummary } from "./ga.js";
import { Admin, Hit, Item, Lead } from "./models.js";
import { asyncRoute, isEmail } from "./util.js";

export const siteUrl = () => (process.env.SITE_URL || "https://rao-and-sapru.vercel.app").replace(/\/$/, "");

export const adminRoutes = Router();
adminRoutes.use(requireAdmin);

const typeOf = (req, res) => {
  const t = contentTypes[req.params.type];
  if (!t) res.status(404).json({ error: "Unknown content type." });
  return t;
};
const validId = (id) => mongoose.isValidObjectId(id);
const out = (i) => ({ id: String(i._id), data: i.data, order: i.order, updatedAt: i.updatedAt });

// ---- content ----
// The sidebar, plus a Divisions group: "All Divisions" and one link per division page (from the database).
adminRoutes.get(
  "/types",
  asyncRoute(async (req, res) => {
    const divs = await Item.find({ type: "divisions" }).sort({ order: 1, createdAt: 1 }).lean();
    const divisionSection = {
      title: "Divisions",
      items: [
        { id: "divisions", label: "All Divisions", type: "divisions" },
        ...divs.map((d) => ({ id: `division-${d.data.slug}`, label: d.data.title, type: "divisions", filter: { slug: [d.data.slug] } })),
      ],
    };
    res.json({ types: contentTypes, sections: [...sections, divisionSection], siteUrl: siteUrl() });
  }),
);

adminRoutes.get(
  "/content/:type",
  asyncRoute(async (req, res) => {
    if (!typeOf(req, res)) return;
    const items = await Item.find({ type: req.params.type }).sort({ order: 1, createdAt: 1 }).lean();
    res.json({ items: items.map(out) });
  }),
);

async function save(req, res, id) {
  const t = typeOf(req, res);
  if (!t) return;
  const { data, errors } = clean(req.params.type, req.body?.data);
  if (!data) return res.status(400).json({ error: "Invalid content." });
  for (const f of t.fields.filter((f) => f.unique && data[f.key])) {
    const clash = await Item.exists({ type: req.params.type, [`data.${f.key}`]: data[f.key], ...(id ? { _id: { $ne: id } } : {}) });
    if (clash) errors[f.key] = `Another item already uses this ${f.label.toLowerCase()}.`;
  }
  if (Object.keys(errors).length) return res.status(422).json({ error: "Please fix the highlighted fields.", errors });

  let item;
  if (t.singleton) {
    item = await Item.findOneAndUpdate({ type: req.params.type }, { data }, { upsert: true, new: true });
  } else if (id) {
    item = await Item.findOneAndUpdate({ _id: id, type: req.params.type }, { data }, { new: true });
    if (!item) return res.status(404).json({ error: "Not found." });
  } else {
    item = await Item.create({ type: req.params.type, data, order: await Item.countDocuments({ type: req.params.type }) });
  }
  res.status(id ? 200 : 201).json({ item: out(item) });
}

adminRoutes.post("/content/:type", asyncRoute((req, res) => save(req, res)));
adminRoutes.put(
  "/content/:type/:id",
  asyncRoute((req, res) => (validId(req.params.id) ? save(req, res, req.params.id) : res.status(404).json({ error: "Not found." }))),
);

adminRoutes.delete(
  "/content/:type/:id",
  requireFullAdmin,
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Not found." });
    const r = await Item.deleteOne({ _id: req.params.id, type: req.params.type });
    res.status(r.deletedCount ? 200 : 404).json({ ok: !!r.deletedCount });
  }),
);

// new order for a list: { ids: [...] } top to bottom
adminRoutes.patch(
  "/content/:type/order",
  asyncRoute(async (req, res) => {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter(validId).slice(0, 2000) : [];
    await Item.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id, type: req.params.type }, update: { order } } })));
    res.json({ ok: true });
  }),
);

adminRoutes.post("/upload", uploadMiddleware, uploadImage);
adminRoutes.post("/upload-video", uploadVideo);

/** Asks the website (WEBSITE_URL) to drop its cached content; returns its response and parsed body. */
export async function revalidateSite() {
  const r = await fetch(`${process.env.WEBSITE_URL?.replace(/\/$/, "")}/api/revalidate`, {
    method: "POST",
    headers: { "x-site-key": process.env.SITE_API_KEY ?? "" },
    signal: AbortSignal.timeout(30_000),
  }).catch(() => null);
  return { r, body: await r?.json().catch(() => null) };
}

// Puts the latest content on the public website.
// WEBSITE_URL set (VPS): the website drops its cached content at once (/api/revalidate) and returns its pages,
// which the admin then opens one by one to show progress. Otherwise: a full rebuild (deploy hook or flag file).
adminRoutes.post(
  "/publish",
  asyncRoute(async (req, res) => {
    if (process.env.WEBSITE_URL) {
      const { r, body } = await revalidateSite();
      if (!r?.ok || !Array.isArray(body?.paths)) {
        console.error("publish: website revalidate failed", r?.status, body?.error);
        return res.status(502).json({ error: body?.error ?? "The website didn't respond. Check that it's running, then publish again." });
      }
      return res.json({ ok: true, instant: true, paths: body.paths, message: "Published. The website shows the latest content." });
    }
    const hook = process.env.DEPLOY_HOOK_URL;
    const flag = process.env.PUBLISH_FLAG_FILE;
    // self-hosted (VPS): leave a flag; deploy/publish-watcher.sh (cron) rebuilds the website when it sees it,
    // so this API never needs control of Docker
    if (!hook && flag) {
      await writeFile(flag, new Date().toISOString());
      return res.json({ ok: true, message: "Publishing started. The website updates in about 3 minutes." });
    }
    if (!hook) return res.status(503).json({ error: "Publishing isn't set up yet (DEPLOY_HOOK_URL or PUBLISH_FLAG_FILE is missing on the server)." });
    const r = await fetch(hook, { method: "POST" });
    if (!r.ok) return res.status(502).json({ error: "The website host didn't accept the publish request. Try again in a minute." });
    res.json({ ok: true, message: "Publishing started. The website updates in about 2 minutes." });
  }),
);

// What happened to the last publish on the VPS, from the files publish-watcher.sh leaves next to the flag:
// requested (waiting for the watcher), building, and status ("published|failed|building <ISO time>").
adminRoutes.get(
  "/publish",
  asyncRoute(async (req, res) => {
    const flag = process.env.PUBLISH_FLAG_FILE;
    if (!flag || process.env.WEBSITE_URL) return res.json({ tracked: false }); // instant publish has no build to track
    const dir = path.dirname(flag);
    const since = await stat(flag).then((s) => s.mtime.toISOString(), () => null);
    const building = await stat(path.join(dir, "building")).then(() => true, () => false);
    const [state, at] = (await readFile(path.join(dir, "status"), "utf8").catch(() => "")).trim().split(" ");
    res.json({ tracked: true, waitingSince: since, building, last: state ? { state, at } : null });
  }),
);

// ---- leads (website enquiry form) ----
adminRoutes.get(
  "/leads",
  asyncRoute(async (req, res) => {
    const filter = typeof req.query.type === "string" && req.query.type !== "all" ? { type: req.query.type } : {};
    const [leads, counts] = await Promise.all([
      Lead.find(filter).sort({ createdAt: -1 }).limit(500).lean(),
      Lead.aggregate([{ $group: { _id: "$type", n: { $sum: 1 }, unread: { $sum: { $cond: ["$read", 0, 1] } } } }]),
    ]);
    res.json({ leads: leads.map(({ _id, __v, ...l }) => ({ id: String(_id), ...l })), counts: counts.map((c) => ({ type: c._id, n: c.n, unread: c.unread })) });
  }),
);
adminRoutes.patch(
  "/leads/:id",
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Not found." });
    await Lead.updateOne({ _id: req.params.id }, { read: req.body?.read === true });
    res.json({ ok: true });
  }),
);
adminRoutes.delete(
  "/leads/:id",
  requireFullAdmin,
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Not found." });
    await Lead.deleteOne({ _id: req.params.id });
    res.json({ ok: true });
  }),
);

// ---- analytics ----
adminRoutes.get(
  "/analytics",
  asyncRoute(async (req, res) => {
    const days = Math.min(365, Math.max(1, Number(req.query.days) || 30));
    const since = new Date(Date.now() - days * 864e5);
    const people = { at: { $gte: since }, bot: null };
    const bots = { at: { $gte: since }, bot: { $ne: null } };
    const day = { $dateToString: { format: "%Y-%m-%d", date: "$at" } };
    const [views, visitors, crawls, byDay, pages, botNames, referrers, countries] = await Promise.all([
      Hit.countDocuments(people),
      Hit.distinct("visitor", people).then((v) => v.length),
      Hit.countDocuments(bots),
      Hit.aggregate([
        { $match: { at: { $gte: since } } },
        { $group: { _id: day, views: { $sum: { $cond: [{ $eq: ["$bot", null] }, 1, 0] } }, crawls: { $sum: { $cond: [{ $eq: ["$bot", null] }, 0, 1] } }, v: { $addToSet: { $cond: [{ $eq: ["$bot", null] }, "$visitor", "$$REMOVE"] } } } },
        { $project: { _id: 0, day: "$_id", views: 1, crawls: 1, visitors: { $size: "$v" } } },
        { $sort: { day: 1 } },
      ]),
      Hit.aggregate([{ $match: people }, { $group: { _id: "$path", n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 15 }]),
      Hit.aggregate([{ $match: bots }, { $group: { _id: "$bot", n: { $sum: 1 } } }, { $sort: { n: -1 } }]),
      Hit.aggregate([{ $match: { ...people, referrer: { $nin: [null, ""] } } }, { $group: { _id: "$referrer", n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 10 }]),
      Hit.aggregate([{ $match: { ...people, country: { $nin: [null, ""] } } }, { $group: { _id: "$country", n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 10 }]),
    ]);
    const pairs = (a) => a.map((x) => ({ name: x._id, n: x.n }));
    // Visitor numbers straight from Google Analytics 4 when connected, so the Dashboard matches GA exactly;
    // crawlers always come from the server's own logs (GA4 never sees them).
    let ga = null;
    let gaError = null;
    if (gaConfigured()) {
      try {
        ga = await gaSummary(days);
      } catch (e) {
        gaError = e.message;
      }
    }
    res.json({ days, views, visitors, crawls, byDay, pages: pairs(pages), bots: pairs(botNames), referrers: pairs(referrers), countries: pairs(countries), ga, gaError, gaConfigured: gaConfigured() });
  }),
);

// ---- admins (full admins only: an editor must not be able to make itself an admin) ----
const ROLES = ["admin", "editor"];
adminRoutes.get(
  "/admins",
  requireFullAdmin,
  asyncRoute(async (req, res) => res.json({ admins: (await Admin.find().sort({ createdAt: 1 }).lean()).map(publicAdmin), me: String(req.admin._id) })),
);
adminRoutes.post(
  "/admins",
  requireFullAdmin,
  asyncRoute(async (req, res) => {
    const { email, password, name, role = "admin" } = req.body ?? {};
    if (!ROLES.includes(role)) return res.status(400).json({ error: "Choose Admin or Editor access." });
    if (!isEmail(email)) return res.status(400).json({ error: "Enter a valid email address." });
    const bad = checkPassword(password);
    if (bad) return res.status(400).json({ error: bad });
    if (await Admin.exists({ email: email.toLowerCase() })) return res.status(409).json({ error: "An admin with this email already exists." });
    const a = await Admin.create({ email, name: typeof name === "string" ? name.slice(0, 100) : undefined, passwordHash: await bcrypt.hash(password, 12), addedBy: req.admin.email, role });
    res.status(201).json({ admin: publicAdmin(a) });
  }),
);
adminRoutes.patch(
  "/admins/:id",
  requireFullAdmin,
  asyncRoute(async (req, res) => {
    if (req.params.id === String(req.admin._id)) return res.status(400).json({ error: "You can't change your own access." });
    if (!validId(req.params.id)) return res.status(404).json({ error: "Not found." });
    if (!ROLES.includes(req.body?.role)) return res.status(400).json({ error: "Choose Admin or Editor access." });
    const a = await Admin.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).lean();
    if (!a) return res.status(404).json({ error: "Not found." });
    res.json({ admin: publicAdmin(a) });
  }),
);
adminRoutes.delete(
  "/admins/:id",
  requireFullAdmin,
  asyncRoute(async (req, res) => {
    if (req.params.id === String(req.admin._id)) return res.status(400).json({ error: "You can't remove your own account." });
    if (!validId(req.params.id)) return res.status(404).json({ error: "Not found." });
    await Admin.deleteOne({ _id: req.params.id });
    res.json({ ok: true });
  }),
);
