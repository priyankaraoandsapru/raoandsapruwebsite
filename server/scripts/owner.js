// Creates or resets the /websitelinks owner login, and optionally stores the admin access key.
//   OWNER_PASSWORD=... node --env-file=.env scripts/owner.js <login>        create / reset the owner login
//   node --env-file=.env scripts/owner.js --access-key                      store ADMIN_ACCESS_KEY (hashed) as the key
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { checkPassword } from "../src/auth.js";
import { Owner, Setting } from "../src/models.js";

const arg = process.argv[2];
await mongoose.connect(process.env.MONGODB_URI);
if (arg === "--access-key") {
  const key = process.env.ADMIN_ACCESS_KEY;
  if (!key || key.length < 8) throw new Error("ADMIN_ACCESS_KEY must be set (8+ characters).");
  await Setting.updateOne({ key: "adminAccessKeyHash" }, { value: await bcrypt.hash(key, 12) }, { upsert: true });
  console.log("admin access key stored");
} else {
  const login = arg?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD;
  if (!login) throw new Error("Usage: OWNER_PASSWORD=... node scripts/owner.js <login>");
  const bad = checkPassword(password);
  if (bad) throw new Error(bad);
  await Owner.updateOne({ login }, { login, passwordHash: await bcrypt.hash(password, 12) }, { upsert: true });
  console.log(`owner login "${login}" saved`);
}
await mongoose.disconnect();
