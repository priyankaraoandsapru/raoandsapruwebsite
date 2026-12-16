import bcrypt from "bcryptjs";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import jwt from "jsonwebtoken";
import { Admin } from "./models.js";
import { adminKeyOk } from "./accessKey.js";
import { asyncRoute, isEmail } from "./util.js";

const COOKIE = "rsf_admin";
const DAYS = 7;

const cookieOpts = () => ({
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  maxAge: DAYS * 24 * 3600 * 1000,
  path: "/",
});

export function issueSession(res, admin) {
  const token = jwt.sign({ sub: String(admin._id) }, process.env.JWT_SECRET, { expiresIn: `${DAYS}d` });
  res.cookie(COOKIE, token, cookieOpts());
}

/** Allows the request only with a valid session for an admin that still exists. */
export const requireAdmin = asyncRoute(async (req, res, next) => {
  try {
    const { sub } = jwt.verify(req.cookies?.[COOKIE] ?? "", process.env.JWT_SECRET);
    req.admin = await Admin.findById(sub).lean();
  } catch {
    req.admin = null;
  }
  if (!req.admin) return res.status(401).json({ error: "Please log in." });
  next();
});

export const publicAdmin = (a) => ({ id: String(a._id), email: a.email, name: a.name ?? "", role: a.role ?? "admin", createdAt: a.createdAt, addedBy: a.addedBy ?? null });

/** After requireAdmin: only full admins (not editors), for deleting and managing accounts. */
export const requireFullAdmin = (req, res, next) =>
  (req.admin.role ?? "admin") === "admin" ? next() : res.status(403).json({ error: "Only an admin can do this. Editors can add and edit but not delete." });

export function checkPassword(password) {
  if (typeof password !== "string" || password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 200) return "Password is too long.";
  return null;
}

// Slows down password and access-key guessing. Keyed per account / per action rather than per IP, because
// requests through raoandsapru.com/data-admin all arrive from Vercel's addresses.
const limiter = (keyGenerator, limit) =>
  rateLimit({ windowMs: 15 * 60 * 1000, limit, keyGenerator, standardHeaders: "draft-8", legacyHeaders: false, message: { error: "Too many attempts. Try again in 15 minutes." } });
const loginLimit = limiter((req) => `login:${String(req.body?.email ?? "").toLowerCase().slice(0, 200)}`, 10);
const signupLimit = limiter(() => "signup", 20);

export const authRoutes = Router();

authRoutes.post(
  "/signup",
  signupLimit,
  asyncRoute(async (req, res) => {
    const { email, password, name, accessKey } = req.body ?? {};
    if (!(await adminKeyOk(accessKey))) return res.status(403).json({ error: "Invalid admin access key." });
    if (!isEmail(email)) return res.status(400).json({ error: "Enter a valid email address." });
    const bad = checkPassword(password);
    if (bad) return res.status(400).json({ error: bad });
    if (await Admin.exists({ email: email.toLowerCase() })) return res.status(409).json({ error: "An admin with this email already exists. Please log in." });
    const admin = await Admin.create({ email, name: typeof name === "string" ? name.slice(0, 100) : undefined, passwordHash: await bcrypt.hash(password, 12), addedBy: "signup" });
    issueSession(res, admin);
    res.status(201).json({ admin: publicAdmin(admin) });
  }),
);

authRoutes.post(
  "/login",
  loginLimit,
  asyncRoute(async (req, res) => {
    const { email, password } = req.body ?? {};
    const admin = isEmail(email) ? await Admin.findOne({ email: email.toLowerCase() }) : null;
    // same message for unknown email and wrong password, so emails can't be probed
    if (!admin || typeof password !== "string" || !(await bcrypt.compare(password, admin.passwordHash))) {
      return res.status(401).json({ error: "Wrong email or password." });
    }
    issueSession(res, admin);
    res.json({ admin: publicAdmin(admin) });
  }),
);

authRoutes.post("/logout", (req, res) => {
  res.clearCookie(COOKIE, { ...cookieOpts(), maxAge: undefined });
  res.json({ ok: true });
});

authRoutes.get("/me", requireAdmin, (req, res) => res.json({ admin: publicAdmin(req.admin) }));
