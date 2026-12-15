import bcrypt from "bcryptjs";
import { Setting } from "./models.js";
import { sameSecret } from "./util.js";

/** The admin access key: the one set at /websitelinks (stored hashed), else ADMIN_ACCESS_KEY from the server's .env. */
export async function adminKeyOk(key) {
  if (typeof key !== "string" || !key) return false;
  const hash = (await Setting.findOne({ key: "adminAccessKeyHash" }).lean())?.value;
  return hash ? bcrypt.compare(key, hash) : sameSecret(key, process.env.ADMIN_ACCESS_KEY);
}
