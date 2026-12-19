// Content edited in the admin panel. The site fetches it while running (getCms, cached under the "cms" tag) and
// the admin's Publish button clears that cache (/api/revalidate), so edits show in seconds without a rebuild.
// cms.json (pulled before each build, scripts/pull-content.mjs) is only the fallback when the API can't be reached.
// All content comes from here: the website has no built-in copy (the admin's starting data is server/seed/content.json).
import { cacheLife, cacheTag } from "next/cache";
import seed from "../../server/seed/content.json";
import raw from "./cms.json";
import type { Img, Project } from "./projects";
import type { Talent } from "./talent";

export type Image = Partial<Img> & { src: string };

// Titles, subtitles and lists of the pages. The keys are those of the admin's starting data; any can be emptied.
export type PersonRow = { name: string; line?: string; photo?: Image; link?: string; source?: string };
export type SongRow = { title: string; views: string; image?: Image; link?: string };
export type RecordRow = { title: string; big?: string; line1?: string; line2?: string; image?: Image };
export type FilmSong = { title: string; artists?: string; youtubeId?: string; slug?: string };
type Texts<T, Lists extends object = object> = Partial<Omit<T, keyof Lists> & Lists>;
export type PageTexts = {
  homeHighlights: Texts<typeof seed.homeHighlights, { filmImage: Image; songs: SongRow[]; stars: PersonRow[]; singers: PersonRow[] }>;
  filmsTexts: Texts<typeof seed.filmsTexts, { records: RecordRow[]; starCast: PersonRow[]; castPhotos: PersonRow[] }>;
  musicTexts: Texts<typeof seed.musicTexts, { filmSongs: FilmSong[] }>;
  artistsTexts: Texts<typeof seed.artistsTexts, { starCast: PersonRow[]; introduced: PersonRow[]; introducedSingers: PersonRow[] }>;
  detailTexts: Texts<typeof seed.detailTexts>;
};
// the starting texts, until the admin has its own (an API from before they existed)
export const startingTexts: PageTexts = seed;
export const startingDemographics = seed.demographics as NonNullable<Cms["demographics"]>;

export type Cms = Partial<{ [K in keyof PageTexts]: PageTexts[K] | null }> & Partial<{
  projects: Project[];
  talent: Talent[];
  actors: { name: string; gender?: string; photo?: Image; photoSource?: string; bio?: string; since?: number; instagram?: string; wikipedia?: string; rsfProjects?: number; videos?: { title: string; url: string }[] }[];
  team: { name: string; role: string; summary: string; bio?: string; portrait: Img; imdb?: string; instagram?: string; linkedin?: string }[];
  socials: { label: string; href: string; name?: string; icon?: Image; color?: string }[];
  awards: { award: string; body: string; year: number; work: string }[];
  timeline: { year: number; text: string }[];
  newRelease: { youtubeId: string; title: string; previous?: { title: string; youtubeId: string }[]; promoImages?: Image[] } | null;
  divisions: CmsDivision[];
  services: { title: string; id: string; body: string; detail: string; deliverables?: string; image: Img }[];
  classics?: { title: string; kind: "pop" | "ghazal" | "remix" | "bhajan"; artists?: string; youtubeId?: string; about?: string }[];
  credit?: { name: string; url?: string }; // the footer's "Designed by", set at /websitelinks
  promoVideos?: { title: string; description?: string; youtubeId?: string; video?: { src: string } }[]; // home page slider
  journey: { title: string; slug: string; showOn: "both" | "films" | "music"; image: Img; body: string }[];
  companyInfo: {
    showContacts?: boolean;
    phones?: { number: string }[];
    emails?: { label: string; address: string }[];
    address?: string;
    mapUrl?: string;
    aboutHeading: string;
    aboutBody: string;
    aboutMore?: string;
    journeyIntro?: string;
    talentIntro?: string;
  } | null;
  demographics: { heading: string; rows: { before: string; platform?: "youtube" | "spotify"; after?: string; big?: boolean }[] } | null;
  homeCards: {
    filmsKicker: string;
    filmsName: string;
    filmsLine: string;
    filmsImage: Image;
    musicKicker: string;
    musicName: string;
    musicLine: string;
    musicImage: Image;
    talentsKicker?: string;
    talentsName?: string;
    talentsLine?: string;
    talentsImage?: Image;
  } | null;
}>;

export type CmsDivision = {
  title: string;
  slug: string;
  image?: Image;
  intro: string;
  overview?: string; // paragraphs separated by a blank line
  contacts?: string; // one per line
  services?: string; // one per line
  heroLogo?: string;
  badge?: string;
  writeIn?: string;
  contactEmail?: boolean;
  socials?: boolean;
  hideContactButton?: boolean;
  linkLabel?: string;
  linkUrl?: string;
  linkNote?: string;
  galleryTitle?: string;
  gallery?: Image[];
  heroFilms?: string; // project slugs, one per line
  heroGrid?: "catalogue" | "talent";
  heroKicker?: string;
  heroHeading?: string;
  subnav?: boolean;
  overviewTitle?: string;
  hideOverviewTitle?: boolean;
  readMore?: number;
  hidePointOfContact?: boolean;
  footnoteText?: string;
  footnoteLink?: string;
  footnoteUrl?: string;
  notices?: { title: string; text: string; buttonLabel?: string; buttonUrl?: string }[];
  filmSets?: { title: string; slugs: string }[];
  talent?: boolean;
  highlightsTitle?: string;
  highlights?: { image: Image; text: string }[];
  officesTitle?: string;
  offices?: { name: string; lines: string }[];
  facilitiesTitle?: string;
  facilities?: { name: string; detail: string; image?: Image }[];
  photosTitle?: string;
  photos?: Image[];
  bannerTitle?: string;
  bannerImage?: Image;
  bannerHeading?: string;
  bannerText?: string;
  stepsTitle?: string;
  stepsIntro?: string;
  steps?: { title: string; text: string }[];
  testimonials?: boolean;
  noCta?: boolean;
};

const snapshot = raw as Cms;

// Uploaded images live on the API server: make their paths absolute for the website (same as pull-content.mjs).
const publicBase = (process.env.CMS_PUBLIC_URL || process.env.CMS_URL || "").replace(/\/$/, "");
const abs = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(abs)
    : v && typeof v === "object"
      ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "src" && typeof x === "string" && x.startsWith("/api/files/") ? publicBase + x : abs(x)]))
      : v;

/** The admin content, fetched from the API and cached until the next Publish (or the last snapshot on failure). */
export async function getCms(): Promise<Cms> {
  "use cache";
  cacheTag("cms");
  const base = process.env.CMS_URL?.replace(/\/$/, "");
  if (!base) {
    cacheLife("max");
    return snapshot;
  }
  try {
    const res = await fetch(`${base}/api/content`, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const content = abs(await res.json()) as Cms;
    if (!Array.isArray(content.talent)) throw new Error("unexpected response");
    // fields the site's types require
    content.projects = content.projects?.map((p) => ({ ...p, gallery: p.gallery ?? [], credits: p.credits ?? [] }));
    content.talent = content.talent?.map((t) => ({ ...t, instagram: t.instagram ?? "" }));
    cacheLife("max"); // until the admin publishes again
    return content;
  } catch (e) {
    console.error(`[cms] could not load ${base}/api/content, using the last snapshot:`, e);
    cacheLife("minutes"); // try again soon
    return snapshot;
  }
}
