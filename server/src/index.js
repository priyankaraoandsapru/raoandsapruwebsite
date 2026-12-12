import mongoose from "mongoose";
import { createApp } from "./app.js";

const required = ["MONGODB_URI", "JWT_SECRET", "ADMIN_ACCESS_KEY", "SITE_API_KEY"];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")} (see server/.env.example)`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET must be at least 32 characters.");
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
} catch (e) {
  const local = /127\.0\.0\.1|localhost/.test(process.env.MONGODB_URI);
  console.error(`\nCan't reach MongoDB (${e.message.split("\n")[0]}).`);
  console.error(local ? "Local database: open Docker Desktop, wait for \"Engine running\", then run npm run dev again.\n" : "Check MONGODB_URI and that this server's IP is allowed in Atlas → Network Access.\n");
  process.exit(1);
}
const port = Number(process.env.PORT) || 4000;
createApp().listen(port, () => console.log(`API and admin on http://localhost:${port}`));
