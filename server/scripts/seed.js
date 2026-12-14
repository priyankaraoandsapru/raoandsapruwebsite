// Loads seed/content.json (the website's current content) into MongoDB.
// Fills empty content types; for existing ones it only adds missing fields (matched by slug), never overwriting
// edits made in the admin panel.
import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import { clean, contentTypes } from "../src/contentTypes.js";
import { Item } from "../src/models.js";

const seed = JSON.parse(readFileSync(new URL("../seed/content.json", import.meta.url), "utf8"));
await mongoose.connect(process.env.MONGODB_URI);

for (const [type, value] of Object.entries(seed)) {
  if (!contentTypes[type]) continue;
  if (await Item.exists({ type })) {
    // already has content: only add fields that are missing (e.g. new song types), never overwrite edits
    const key = contentTypes[type].singleton ? null : contentTypes[type].fields.find((f) => f.unique)?.key;
    if (!contentTypes[type].singleton && !key) {
      console.log(`${type}: already has content, skipped`);
      continue;
    }
    let filled = 0;
    for (const row of Array.isArray(value) ? value : [value]) {
      const item = await Item.findOne(key ? { type, [`data.${key}`]: row[key] } : { type });
      if (!item) continue;
      const missing = Object.fromEntries(Object.entries(clean(type, row).data).filter(([k]) => item.data[k] === undefined));
      if (!Object.keys(missing).length) continue;
      item.data = { ...item.data, ...missing };
      item.markModified("data");
      await item.save();
      filled++;
    }
    console.log(`${type}: already has content, filled missing fields on ${filled}`);
    continue;
  }
  const rows = Array.isArray(value) ? value : [value];
  let ok = 0;
  for (const [order, row] of rows.entries()) {
    const { data, errors } = clean(type, row);
    if (Object.keys(errors).length) {
      console.warn(`${type} #${order + 1} skipped:`, errors);
      continue;
    }
    await Item.create({ type, data, order });
    ok++;
  }
  console.log(`${type}: ${ok}/${rows.length} added`);
}
// Actors, lyric writers and composers are their own lists (the website no longer adds people from credits):
// once, add an entry for everyone credited on a project who has none, so nobody disappears from the site.
// It runs only once, so people deleted in the admin later stay deleted.
const MIGRATION = { type: "_migration", "data.name": "people-from-credits" };
if (!(await Item.exists(MIGRATION))) {
  const projects = await Item.find({ type: "projects" }).lean();
  const credited = { actors: { roles: ["Cast"], split: /,/ }, lyricists: { roles: ["Lyrics"], split: /,| & | and / }, composers: { roles: ["Music", "Composer"], split: /,| & | and / } };
  for (const [type, { roles, split }] of Object.entries(credited)) {
    const names = projects.flatMap((p) => (p.data.credits ?? []).filter((c) => roles.includes(c.role)).flatMap((c) => c.name.split(split)));
    const have = new Set((await Item.find({ type }).lean()).map((i) => i.data.name));
    let order = await Item.countDocuments({ type });
    let added = 0;
    for (const name of new Set(names.map((n) => n.trim()).filter(Boolean))) {
      if (have.has(name)) continue;
      await Item.create({ type, data: { name }, order: order++ });
      added++;
    }
    console.log(`${type}: ${added} added from project credits`);
  }
  await Item.create({ type: "_migration", data: { name: "people-from-credits" } });
}
await mongoose.disconnect();
