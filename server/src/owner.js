// /websitelinks: the website owner's own login (not the client's admin accounts). It edits the footer's
// "Designed by" credit and sets the admin access key that new admin sign-ups need.
import bcrypt from "bcryptjs";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import jwt from "jsonwebtoken";
import { revalidateSite } from "./admin.js";
import { checkPassword } from "./auth.js";
import { Owner, Setting } from "./models.js";
import { asyncRoute } from "./util.js";

const COOKIE = "rsf_owner";
const AUD = "websitelinks"; // so an admin session token can never pass as an owner one, nor the reverse
const HOURS = 12;
export const DEFAULT_CREDIT = { name: "Gautam Prasad", url: "https://portfolio-one-theta-ir9w19ku3v.vercel.app/" };

const cookieOpts = () => ({ httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: HOURS * 3600 * 1000, path: "/" });

export const getCredit = async () => ({ ...DEFAULT_CREDIT, ...(await Setting.findOne({ key: "credit" }).lean())?.value });

const requireOwner = asyncRoute(async (req, res, next) => {
  try {
    const { sub } = jwt.verify(req.cookies?.[COOKIE] ?? "", process.env.JWT_SECRET, { audience: AUD });
    req.owner = await Owner.findById(sub);
  } catch {
    req.owner = null;
  }
  if (!req.owner) return res.status(401).json({ error: "Please log in." });
  next();
});

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: () => "owner-login", // one owner account: limit all guesses together
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again in 15 minutes." },
});

export const ownerRoutes = Router();

ownerRoutes.post(
  "/login",
  loginLimit,
  asyncRoute(async (req, res) => {
    const { login, password } = req.body ?? {};
    const owner = typeof login === "string" && login.length <= 100 ? await Owner.findOne({ login: login.trim().toLowerCase() }) : null;
    if (!owner || typeof password !== "string" || !(await bcrypt.compare(password, owner.passwordHash))) return res.status(401).json({ error: "Wrong login or password." });
    res.cookie(COOKIE, jwt.sign({ sub: String(owner._id) }, process.env.JWT_SECRET, { audience: AUD, expiresIn: `${HOURS}h` }), cookieOpts());
    res.json({ login: owner.login, credit: await getCredit() });
  }),
);

ownerRoutes.post("/logout", (req, res) => {
  res.clearCookie(COOKIE, { ...cookieOpts(), maxAge: undefined });
  res.json({ ok: true });
});

ownerRoutes.get("/me", requireOwner, asyncRoute(async (req, res) => res.json({ login: req.owner.login, credit: await getCredit() })));

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

ownerRoutes.put(
  "/credit",
  requireOwner,
  asyncRoute(async (req, res) => {
    const name = str(req.body?.name, 100);
    const url = str(req.body?.url, 500);
    if (!name) return res.status(400).json({ error: "Enter the name to show after “Designed by”." });
    if (url && !/^https:\/\/[^\s]+$/.test(url)) return res.status(400).json({ error: "Enter a full link starting with https://" });
    await Setting.updateOne({ key: "credit" }, { value: { name, url } }, { upsert: true });
    const { r } = process.env.WEBSITE_URL ? await revalidateSite() : { r: null };
    res.json({ credit: { name, url }, live: !!r?.ok, message: r?.ok ? "Saved. The website shows it now." : "Saved. It shows on the website after its next update." });
  }),
);

ownerRoutes.put(
  "/access-key",
  requireOwner,
  asyncRoute(async (req, res) => {
    const key = req.body?.key;
    if (typeof key !== "string" || key.length < 8 || key.length > 200) return res.status(400).json({ error: "The access key must be 8 to 200 characters." });
    await Setting.updateOne({ key: "adminAccessKeyHash" }, { value: await bcrypt.hash(key, 12) }, { upsert: true });
    res.json({ message: "Saved. New admin sign-ups need this access key from now on." });
  }),
);

ownerRoutes.put(
  "/password",
  requireOwner,
  asyncRoute(async (req, res) => {
    const { current, next } = req.body ?? {};
    if (typeof current !== "string" || !(await bcrypt.compare(current, req.owner.passwordHash))) return res.status(403).json({ error: "Your current password is wrong." });
    const bad = checkPassword(next);
    if (bad) return res.status(400).json({ error: bad });
    req.owner.passwordHash = await bcrypt.hash(next, 12);
    await req.owner.save();
    res.json({ message: "Password changed." });
  }),
);
