// Everyone with an RSF Talents page: the admin's singers, actors, lyric writers and composers.
import type { Cms } from "./cmsContent";
import { castOf, projectVideos, youtubeId, type Project } from "./projects";
import type { Talent } from "./talent";

export type Kind = "actor" | "singer" | "lyricist" | "composer";

// URL segment and labels per kind: /talents/<path>/<person>
export const kinds: Record<Kind, { path: string; title: string; one: string }> = {
  actor: { path: "actors", title: "Actors & Actresses", one: "Actor" },
  singer: { path: "singers", title: "Singers", one: "Singer" },
  lyricist: { path: "lyricists", title: "Lyric Writers", one: "Lyric writer" },
  composer: { path: "composers", title: "Composers", one: "Composer" },
};
export const personUrl = (p: Pick<Person, "kind" | "slug">) => `/talents/${kinds[p.kind].path}/${p.slug}`;

export type Person = {
  slug: string;
  name: string;
  kind: Kind;
  photo?: { src: string; alt: string; width?: number; height?: number; source?: string };
  bio?: string;
  bioSource?: string; // where the bio text comes from, credited on the page
  since?: number;
  instagram?: string;
  rsfProjects?: number;
  videos: { title: string; id: string }[]; // shot with Rao & Sapru
  work: Project[]; // Rao & Sapru projects they appear in
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Credits list several people as "A, B" or "A & B"; a hyphenated duo (Sajid–Wajid) stays one name.
const creditNames = (p: Project, roles: string[], split: RegExp) =>
  p.credits
    .filter((c) => roles.includes(c.role))
    .flatMap((c) => c.name.split(split))
    .map((n) => n.trim())
    .filter(Boolean);

/** Everyone with a talents page: the admin's entries, each linked to the projects that credit them (see getData). */
export function buildPeople(projects: Project[], talent: Talent[], cms: Cms) {
  const singers: Person[] = talent.map((t) => ({
    slug: slugify(t.name),
    name: t.name,
    kind: "singer",
    photo: t.image,
    bio: t.bio,
    since: t.since,
    instagram: t.instagram,
    rsfProjects: t.rsfProjects,
    videos: (t.videos ?? []).map((v) => ({ title: v.title, id: youtubeId(v.url) })).filter((v): v is { title: string; id: string } => !!v.id),
    work: [],
  }));

  const fromEntries = (entries: NonNullable<Cms["lyricists"]>, kind: Kind, credited: (p: Project) => string[]): Person[] =>
    entries.map((e) => {
      const work = projects.filter((p) => credited(p).includes(e.name));
      return {
        slug: slugify(e.name),
        name: e.name,
        kind,
        photo: e.photo && { src: e.photo.src, alt: `Portrait of ${e.name}`, width: e.photo.width, height: e.photo.height, source: e.photoSource },
        bio: e.bio,
        bioSource: e.wikipedia,
        since: e.since,
        instagram: e.instagram,
        videos: work.flatMap(projectVideos),
        work,
      };
    });
  const actorsList = fromEntries(cms.actors ?? [], "actor", castOf);
  const lyricists = fromEntries(cms.lyricists ?? [], "lyricist", (p) => creditNames(p, ["Lyrics"], /,| & | and /));
  const composers = fromEntries(cms.composers ?? [], "composer", (p) => creditNames(p, ["Music", "Composer"], /,| & | and /));
  // actor portraits by name, for the cast lists on project pages
  const castPhotos = Object.fromEntries(actorsList.flatMap((a) => (a.photo ? [[a.name, { src: a.photo.src, source: a.photo.source ?? "" }]] : [])));

  const peopleOf: Record<Kind, Person[]> = { actor: actorsList, singer: singers, lyricist: lyricists, composer: composers };
  return { singers, actorsList, lyricists, composers, peopleOf, castPhotos };
}
export const kindByPath = (path: string) => (Object.keys(kinds) as Kind[]).find((k) => kinds[k].path === path);
