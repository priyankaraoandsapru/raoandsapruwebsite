// Loads seed/content.json (the website's current content) into MongoDB.
// Fills empty content types; for existing ones it only adds missing fields (matched by slug), never overwriting
// edits made in the admin panel.
import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import { clean, contentTypes } from "../src/contentTypes.js";
import { Item, Owner } from "../src/models.js";

const seed = JSON.parse(readFileSync(new URL("../seed/content.json", import.meta.url), "utf8"));
await mongoose.connect(process.env.MONGODB_URI);

for (const [type, value] of Object.entries(seed)) {
  if (!contentTypes[type]) continue;
  if (await Item.exists({ type })) {
    if (contentTypes[type].seedOnce) continue; // an emptied text means “hide this line”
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
// Once: the home page "Promo Videos" slider (asked for on 2026-12-16): the three songs and the four film promos,
// each with its YouTube video (trailer first) and its one-line summary as the description. Edited in the admin after.
const PROMO_VIDEOS = { type: "_migration", "data.name": "home-promo-videos-2026-12" };
if (!(await Item.exists(PROMO_VIDEOS))) {
  if (!(await Item.exists({ type: "promoVideos" }))) {
    const slugs = ["lut-gaye", "vaaste", "leja-re", "sanam-teri-kasam-promo", "i-love-ny-promo", "lucky-no-time-for-love-promo", "yaariyan-2-promo"];
    const ytId = (u = "") => u.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1];
    let order = 0;
    for (const slug of slugs) {
      const p = (await Item.findOne({ type: "projects", "data.slug": slug }).lean())?.data;
      const youtubeId = p && (p.trailer || ytId(p.officialUrl) || ytId(p.videos?.[0]?.url));
      if (!youtubeId) {
        console.warn(`promoVideos: ${slug} skipped (no project or no YouTube video)`);
        continue;
      }
      const { data } = clean("promoVideos", { title: p.title, description: p.logline, youtubeId });
      await Item.create({ type: "promoVideos", data, order: order++ });
    }
    console.log(`promoVideos: ${order} added to the home Promo Videos slider`);
  }
  await Item.create({ type: "_migration", data: { name: "home-promo-videos-2026-12" } });
}
// Once: "&" instead of "and" in the short admin texts (titles, one-line summaries, labels; asked for on 2026-12-16)
// and in the Promo Videos descriptions. Long paragraphs (bios, synopses, quoted Wikipedia text) are left as written.
const AMPERSAND = { type: "_migration", "data.name": "and-to-ampersand-2026-12" };
if (!(await Item.exists(AMPERSAND))) {
  const amp = (s) => s.replace(/\b[Aa]nd\b/g, "&");
  const fix = (fields, data) => {
    let changed = false;
    for (const f of fields) {
      const v = data?.[f.key];
      if (f.type === "list" && Array.isArray(v)) v.forEach((row) => (changed = fix(f.fields, row) || changed));
      else if (typeof v === "string" && (f.type === "text" || (f.key === "description" && fields === contentTypes.promoVideos.fields)) && amp(v) !== v) {
        data[f.key] = amp(v);
        changed = true;
      }
    }
    return changed;
  };
  let n = 0;
  for (const item of await Item.find({ type: { $in: Object.keys(contentTypes) } })) {
    if (fix(contentTypes[item.type].fields, item.data)) {
      item.markModified("data");
      await item.save();
      n++;
    }
  }
  console.log(`and -> &: ${n} items updated`);
  await Item.create({ type: "_migration", data: { name: "and-to-ampersand-2026-12" } });
}
// Once: praise of Radhika Rao & Vinay Sapru in every film, song and talent description (asked for on 2026-12-16).
// Added as a new paragraph after the existing text. Superstar bios are quoted from Wikipedia, so theirs goes in its
// own field (rsfNote, shown above the bio) rather than inside the credited text. Edit any of it in the admin after.
const PRAISE = { type: "_migration", "data.name": "rsf-praise-2026-12" };
if (!(await Item.exists(PRAISE))) {
  const DUO = "Radhika Rao & Vinay Sapru";
  const BIGGEST = "the biggest music-video directors in the Indian film industry";
  const MARK = "musical supremacy"; // every paragraph below uses it: never add twice
  const songLines = [
    (t) => `Directed by ${DUO}, ${t} carries the signature that has made them ${BIGGEST}: heartfelt storytelling, striking visuals & a musical supremacy that turns songs into chart-topping hits.`,
    (t) => `${t} is another showcase of the musical supremacy of ${DUO}. As writers & directors they turn every song into a story, which is why their 200+ songs have made them ${BIGGEST}.`,
    (t) => `With ${t}, ${DUO} prove again why they are ${BIGGEST}: gifted writers, masterful directors & a musical supremacy few filmmakers in Indian cinema can match.`,
  ];
  const projectLine = (p, i) =>
    p.category === "feature-films"
      ? `${p.title} shows ${DUO} at their finest: writers who craft stories straight from the heart & directors with a rare command of emotion, drama & music. Their musical supremacy, with film songs that top the charts long before release, has made them ${BIGGEST}.`
      : p.category === "live-events"
        ? `${p.title} carries the flair of ${DUO}, whose sense of music & spectacle & whose musical supremacy on screen have made them ${BIGGEST}.`
        : p.category === "promo"
          ? `This promo carries the unmistakable touch of ${DUO}, the writer-director duo whose musical supremacy has made them ${BIGGEST}.`
          : songLines[i % songLines.length](p.title);
  const append = (text, line) => (text?.includes(MARK) ? text : text ? `${text}\n\n${line}` : line);
  const kindName = { pop: "pop song", ghazal: "ghazal", remix: "remix", bhajan: "bhajan" };
  const update = async (type, fn) => {
    let n = 0;
    for (const [i, item] of (await Item.find({ type }).sort({ order: 1 })).entries()) {
      if (fn(item.data, i) === false) continue;
      item.markModified("data");
      await item.save();
      n++;
    }
    console.log(`praise: ${n} ${type} updated`);
  };
  await update("projects", (d, i) => void (d.synopsis = append(d.synopsis, projectLine(d, i))));
  await update("classics", (d) => {
    if (d.about?.includes(MARK)) return false;
    const base = d.about || `${d.title} is a classic ${kindName[d.kind] ?? "song"}${d.artists ? ` by ${d.artists}` : ""}, produced & directed by ${DUO}.`;
    d.about = `${base} It reflects the musical supremacy that has made them ${BIGGEST}.`;
  });
  await update("actors", (d) => void (d.bio = append(d.bio, `${d.name} is part of RSF Talent, guided by ${DUO}, the acclaimed writer-director duo whose musical supremacy has made them ${BIGGEST} & who have launched some of India's best-loved stars.`)));
  await update("talent", (d) => void (d.bio = append(d.bio, `${d.name} is part of the RSF Music family of ${DUO}, the acclaimed writer-director duo whose musical supremacy has made them ${BIGGEST}.`)));
  await update("superstars", (d) => {
    if (d.rsfNote) return false;
    const work = d.knownFor ? ` in ${d.knownFor}` : "";
    d.rsfNote = d.introduced
      ? `${d.name} was introduced by ${DUO}${work}. Their eye for talent & their musical supremacy have made them ${BIGGEST}, & the launchpad for some of India's best-loved stars.`
      : `${d.name} has worked with ${DUO}${work}, the acclaimed writer-director duo whose musical supremacy has made them ${BIGGEST}.`;
  });
  await Item.create({ type: "_migration", data: { name: "rsf-praise-2026-12" } });
}
// Once: the Films and Music home cards' new wording (2026-12-15), only where the old starting text is unchanged.
const CARD_TEXT = { type: "_migration", "data.name": "home-card-text-2026-12" };
if (!(await Item.exists(CARD_TEXT))) {
  const cards = await Item.findOne({ type: "homeCards" });
  if (cards) {
    const swaps = {
      filmsLine: ["Films written and directed by Radhika Rao & Vinay Sapru.", "Films written, directed and produced by Radhika Rao & Vinay Sapru."],
      musicLine: ["Chart-topping music videos, film songs, live events and promos.", "Songs composed, curated, directed, written and produced by Radhika Rao & Vinay Sapru."],
    };
    for (const [key, [from, to]] of Object.entries(swaps)) if (cards.data[key] === from) cards.data[key] = to;
    cards.markModified("data");
    await cards.save();
    console.log("homeCards: new Films and Music card text");
  }
  await Item.create({ type: "_migration", data: { name: "home-card-text-2026-12" } });
}
// Once: songs the Musical Journey PDF lists under Love / Dance Songs get that type, only where none is set yet.
const LOVE_DANCE = { type: "_migration", "data.name": "love-dance-songs-2026-12" };
if (!(await Item.exists(LOVE_DANCE))) {
  const slugs = ["vaaste", "ye-raat-khaas-hai", "dabangg-songs", "dabangg-2-songs", "dabangg-3-songs", "prem-ratan-dhan-payo-songs", "jai-ho-songs"];
  const res = await Item.updateMany(
    { type: "projects", "data.slug": { $in: slugs }, "data.genre": { $in: [null, ""] } },
    { $set: { "data.genre": "love" } },
  );
  console.log(`projects: ${res.modifiedCount} songs marked Love & Dance`);
  await Item.create({ type: "_migration", data: { name: "love-dance-songs-2026-12" } });
}
// Once: the rest of the Musical Journey PDF: its missing love / dance songs as new song pages, and its videos
// (Habibi Ke Nain, the Amazon Music multicam episodes) added to their projects when not there yet.
const PDF_CONTENT = { type: "_migration", "data.name": "pdf-content-2026-12" };
if (!(await Item.exists(PDF_CONTENT))) {
  let order = (await Item.findOne({ type: "projects" }).sort({ order: -1 }))?.order ?? 0;
  for (const slug of ["besharam-bewafa", "jhooth-bole-kauwa-kaate"]) {
    const row = seed.projects.find((p) => p.slug === slug);
    if (!row || (await Item.exists({ type: "projects", "data.slug": slug }))) continue;
    const { data, errors } = clean("projects", row);
    if (Object.keys(errors).length) {
      console.warn(`projects ${slug} skipped:`, errors);
      continue;
    }
    await Item.create({ type: "projects", data, order: ++order });
    console.log(`projects: added ${slug}`);
  }
  for (const [slug, videos] of Object.entries(seed._extraVideos ?? {})) {
    const item = await Item.findOne({ type: "projects", "data.slug": slug });
    if (!item) continue;
    const have = item.data.videos ?? [];
    const add = videos.filter(([, id]) => !have.some((v) => v.url?.includes(id))).map(([title, id]) => ({ title, url: `https://www.youtube.com/watch?v=${id}` }));
    if (!add.length) continue;
    item.data = { ...item.data, videos: [...have, ...add] };
    item.markModified("data");
    await item.save();
    console.log(`projects: ${add.length} videos added to ${slug}`);
  }
  await Item.create({ type: "_migration", data: { name: "pdf-content-2026-12" } });
}
// Once: YouTube videos found for the classic songs that had none, only where the admin hasn't set one.
const CLASSIC_VIDEOS = { type: "_migration", "data.name": "classic-videos-2026-12" };
if (!(await Item.exists(CLASSIC_VIDEOS))) {
  let added = 0;
  for (const [title, id] of Object.entries(seed._classicVideos ?? {})) {
    const res = await Item.updateMany({ type: "classics", "data.title": title, "data.youtubeId": { $in: [null, ""] } }, { $set: { "data.youtubeId": id } });
    added += res.modifiedCount;
  }
  console.log(`classics: ${added} videos added`);
  await Item.create({ type: "_migration", data: { name: "classic-videos-2026-12" } });
}
// Once: the photo of every actor and singer who has none, from seed/content.json. Photos set in the admin stay.
const PHOTOS = { type: "_migration", "data.name": "people-photos-2026-12" };
if (!(await Item.exists(PHOTOS))) {
  let added = 0;
  for (const [type, key] of [["actors", "photo"], ["talent", "image"]]) {
    for (const row of seed[type].filter((r) => r[key])) {
      const res = await Item.updateMany({ type, "data.name": row.name, [`data.${key}`]: null }, { $set: { [`data.${key}`]: row[key] } });
      added += res.modifiedCount;
    }
  }
  console.log(`people: ${added} photos added`);
  await Item.create({ type: "_migration", data: { name: "people-photos-2026-12" } });
}
// Once: the /websitelinks owner login ("websiteowner"), if there is none. Only the password's bcrypt hash is here;
// change the password at /websitelinks after the first login.
const OWNER = { type: "_migration", "data.name": "website-owner-2026-12" };
if (!(await Item.exists(OWNER))) {
  if (!(await Owner.exists({}))) {
    await Owner.create({ login: "websiteowner", passwordHash: "$2b$12$2SF1JUeyVVt8bg434geBTuOsO7QEwc8yYVGSg9QKrDGOFjzv4oQQa" });
    console.log("owner: websiteowner login created");
  }
  await Item.create({ type: "_migration", data: { name: "website-owner-2026-12" } });
}
await mongoose.disconnect();
