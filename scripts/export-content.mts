// One-off: copies the website's current built-in content into server/seed/content.json,
// the starting data for the admin panel. Run: node --experimental-strip-types scripts/export-content.mts
import { writeFileSync } from "node:fs";
import { actorsFrom } from "../src/data/actors.ts";
import { castPhotosFrom } from "../src/data/cast.ts";
import { builtinAwards as awards, builtinFounders as founders, builtinTimeline as timeline } from "../src/data/content.ts";
import { builtinDivisions } from "../src/data/divisions.ts";
import { builtinProjects as projects } from "../src/data/projects.ts";
import { builtinNewRelease, builtinSocials as socials } from "../src/config/site.ts";
import { builtinTalent as talent } from "../src/data/talent.ts";

const actors = actorsFrom({});
const castPhotos = castPhotosFrom({});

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
  newRelease: builtinNewRelease,
  // the admin-editable part of each division (the rest stays in src/data/divisions.ts)
  divisions: builtinDivisions.map((d) => ({
    title: d.title,
    slug: d.slug,
    image: { src: d.image, alt: "", width: 1600, height: 900 },
    intro: d.intro,
    overview: d.overview.join("\n\n"),
    contacts: d.contacts.join("\n"),
    services: d.services.join("\n"),
    heroLogo: d.heroLogo,
    badge: d.badge,
    writeIn: d.writeIn,
    contactEmail: d.contactEmail,
    socials: d.socials,
    hideContactButton: d.overviewButton === false || undefined,
    linkLabel: d.link?.label,
    linkUrl: d.link?.href,
    linkNote: d.link?.note,
    galleryTitle: d.gallery?.title,
    gallery: d.gallery?.shots.map((x) => ({ src: x.src, alt: x.alt, width: 1200, height: 800 })),
  })),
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
