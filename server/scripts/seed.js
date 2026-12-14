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
// Actors are their own list (the website no longer adds people from credits):
// once, add an entry for everyone credited on a project who has none, so nobody disappears from the site.
// It runs only once, so people deleted in the admin later stay deleted.
const MIGRATION = { type: "_migration", "data.name": "people-from-credits" };
if (!(await Item.exists(MIGRATION))) {
  const projects = await Item.find({ type: "projects" }).lean();
  const credited = { actors: { roles: ["Cast"], split: /,/ } };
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
// "Talents" became "Artists" and the lyric writer / composer pages were removed: once, update the starting texts
// that said otherwise. Only exact starting values change; anything edited in the admin is left alone.
const RENAME = { type: "_migration", "data.name": "talents-to-artists" };
if (!(await Item.exists(RENAME))) {
  const swap = async (type, match, changes) => {
    for (const item of await Item.find({ type, ...match })) {
      let changed = false;
      for (const [key, from, to] of changes) {
        const v = item.data[key];
        if (typeof v !== "string") continue;
        const next = from instanceof RegExp || v.includes(from) ? v.replace(from, to) : v;
        if (next !== v) {
          item.data[key] = next;
          changed = true;
        }
      }
      if (changed) {
        item.markModified("data");
        await item.save();
        console.log(`${type}: renamed Talents to Artists`);
      }
    }
  };
  await swap("homeCards", {}, [
    ["talentsKicker", /^Actors · Singers · Writers$/, "Actors · Actresses · Singers"],
    ["talentsName", /^RSF Talents$/, "RSF Artists"],
    ["talentsLine", /^The actors, singers, lyric writers and composers behind our stories\.$/, "The actors, actresses and singers behind our stories."],
  ]);
  await swap("divisions", { "data.slug": "talent" }, [
    ["slug", /^talent$/, "artists"],
    ["title", /^RSF Talent$/, "RSF Artists"],
    ["intro", /^Representing actors, singers, lyricists and composers\.$/, "Representing actors, actresses and singers."],
    ["overview", "RSF Talent manages and develops artists across film and music: actors, singers, lyric writers and composers,", "RSF Artists manages and develops artists across film and music: actors, actresses and singers,"],
    ["overview", "with the talent they are looking for", "with the artists they are looking for"],
    ["contacts", "Talent Management", "Artist Management"],
  ]);
  await swap("companyInfo", {}, [["talentIntro", "our talent pool", "our roster"]]);
  await Item.create({ type: "_migration", data: { name: "talents-to-artists" } });
}
// Once: the release section's side videos asked for on 2026-12-14 (left: Vaaste, Lut Gaye; right: Leja Re,
// Yaad Piya Ki Aane Lagi). Later admin edits are kept, since this runs only once.
const SIDE_VIDEOS = { type: "_migration", "data.name": "release-side-videos-2026-12" };
if (!(await Item.exists(SIDE_VIDEOS))) {
  const release = await Item.findOne({ type: "newRelease" });
  if (release) {
    release.data = { ...release.data, previous: [{"title": "Vaaste", "youtubeId": "BBAyRBTfsOU"}, {"title": "Lut Gaye", "youtubeId": "sCbbMZ-q4-I"}], more: [{"title": "Leja Re", "youtubeId": "NNqLB7znMLU"}, {"title": "Yaad Piya Ki Aane Lagi", "youtubeId": "eN6AYHAT8UM"}] };
    release.markModified("data");
    await release.save();
    console.log("newRelease: side videos set");
  }
  await Item.create({ type: "_migration", data: { name: "release-side-videos-2026-12" } });
}
// Once: pages for the release section's songs that had none (Ye Raat Khaas Hai, Leja Re), taken from seed/content.json.
// A page deleted in the admin later stays deleted, since this runs only once.
const SONG_PAGES = { type: "_migration", "data.name": "release-song-pages-2026-12" };
if (!(await Item.exists(SONG_PAGES))) {
  for (const slug of ["leja-re", "ye-raat-khaas-hai"]) { // each goes first, so Ye Raat Khaas Hai ends up on top
    const row = seed.projects.find((p) => p.slug === slug);
    if (!row || (await Item.exists({ type: "projects", "data.slug": slug }))) continue;
    const { data, errors } = clean("projects", row);
    if (Object.keys(errors).length) {
      console.warn(`projects ${slug} skipped:`, errors);
      continue;
    }
    // first among the music videos, so the new songs lead the music pages
    const first = await Item.findOne({ type: "projects", "data.category": "music-videos" }).sort({ order: 1 });
    await Item.create({ type: "projects", data, order: first ? first.order - 1 : await Item.countDocuments({ type: "projects" }) });
    console.log(`projects: added ${slug}`);
  }
  await Item.create({ type: "_migration", data: { name: "release-song-pages-2026-12" } });
}
// Once: the home page "Promo Videos" strip shows these songs (asked for on 2026-12-14). Untick or tick others in the
// admin afterwards; this runs only once.
const PROMO_STRIP = { type: "_migration", "data.name": "home-promo-strip-2026-12" };
if (!(await Item.exists(PROMO_STRIP))) {
  const slugs = ["ye-raat-khaas-hai", "lut-gaye", "vaaste", "leja-re", "yaad-piya-ki-aane-lagi-2020", "dabangg-songs"];
  const res = await Item.updateMany({ type: "projects", "data.slug": { $in: slugs } }, { $set: { "data.homePromo": true } });
  console.log(`projects: ${res.modifiedCount} songs put in the home Promo Videos strip`);
  await Item.create({ type: "_migration", data: { name: "home-promo-strip-2026-12" } });
}
await mongoose.disconnect();
