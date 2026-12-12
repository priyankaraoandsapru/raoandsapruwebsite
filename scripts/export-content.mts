// One-off: copies the website's current built-in content into server/seed/content.json,
// the starting data for the admin panel. Run: node --experimental-strip-types scripts/export-content.mts
import { writeFileSync } from "node:fs";
import { actors } from "../src/data/actors.ts";
import { castPhotos } from "../src/data/cast.ts";
import { awards, founders, timeline } from "../src/data/content.ts";
import { projects } from "../src/data/projects.ts";
import { site, socials } from "../src/config/site.ts";
import { talent } from "../src/data/talent.ts";

const names = [...new Set([...Object.keys(actors), ...Object.keys(castPhotos)])];
const out = {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- internal flags, not content
  projects: projects.map(({ verified, sample, ...p }) => p),
  talent,
  actors: names.map((name) => ({
    name,
    ...(castPhotos[name] && { photo: { src: castPhotos[name].src, alt: `Portrait of ${name}` }, photoSource: castPhotos[name].source }),
    ...actors[name],
  })),
  team: founders,
  socials: [...socials, { label: "IMDb", href: founders[0].imdb }],
  awards,
  timeline,
  newRelease: site.newRelease,
  homeCards: {
    filmsKicker: "Feature films",
    filmsName: "Rao & Sapru Films",
    filmsLine: "Films written and directed by Radhika Rao & Vinay Sapru.",
    filmsImage: { src: "/work/sanam-teri-kasam.webp", alt: "", width: 1000, height: 1000 },
    musicKicker: "Music videos & live",
    musicName: "RSF Music",
    musicLine: "Chart-topping music videos, film songs, live events and promos.",
    musicImage: { src: "/work/lut-gaye.webp", alt: "", width: 1280, height: 720 },
  },
};
writeFileSync(new URL("../server/seed/content.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.length : 1}`).join(", "));
