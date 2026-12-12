// Content edited in the admin panel, pulled into cms.json before each build (scripts/pull-content.mjs).
// Each data file uses these values when present and its built-in content otherwise ({} = nothing pulled yet).
import raw from "./cms.json";
import type { Img, Project } from "./projects";
import type { Talent } from "./talent";

type Image = Partial<Img> & { src: string };
type CmsPerson = { name: string; photo?: Image; photoSource?: string; bio?: string; since?: number; instagram?: string; wikipedia?: string };

export type Cms = Partial<{
  projects: Project[];
  talent: Talent[];
  actors: { name: string; gender?: string; photo?: Image; photoSource?: string; bio?: string; since?: number; instagram?: string; wikipedia?: string }[];
  lyricists: CmsPerson[];
  composers: CmsPerson[];
  team: { name: string; role: string; summary: string; bio?: string; portrait: Img; imdb?: string; instagram?: string; linkedin?: string }[];
  socials: { label: string; href: string; name?: string; icon?: Image; color?: string }[];
  awards: { award: string; body: string; year: number; work: string }[];
  timeline: { year: number; text: string }[];
  newRelease: { youtubeId: string; title: string; previous?: { title: string; youtubeId: string }[]; promoImages?: Image[] } | null;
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

export const cms = raw as Cms;
