// Everyone with an RSF Talents page: the singers (talent.ts), plus the actors, lyric writers and composers
// credited on Rao & Sapru projects.
import { actorsFrom } from "./actors";
import { castPhotosFrom } from "./cast";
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

/** Everyone with a talents page, built from the current projects, singers and admin profiles (see getData). */
export function buildPeople(projects: Project[], talent: Talent[], cms: Cms) {
  const actors = actorsFrom(cms);
  const castPhotos = castPhotosFrom(cms);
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

  // Every actor named in a project's cast, in order of first appearance.
  const castNames = [...new Set([...projects.flatMap(castOf), ...Object.keys(actors)])];
  const actorsList: Person[] = castNames.map((name) => {
    const work = projects.filter((p) => castOf(p).includes(name));
    const a = actors[name];
    const photo = castPhotos[name];
    return {
      slug: slugify(name),
      name,
      kind: "actor",
      photo: photo && { src: photo.src, alt: `Portrait of ${name}`, source: photo.source },
      bio: a?.bio,
      bioSource: a?.wikipedia,
      since: a?.since,
      instagram: a?.instagram,
      videos: work.flatMap(projectVideos),
      work,
    };
  });

  // Lyric writers and composers: everyone credited for "Lyrics" or "Music" on a project.
  // Credits list several people as "A, B" or "A & B"; a hyphenated duo (Sajid–Wajid) stays one entry.
  const creditedAs = (roles: string[], kind: Kind, profiles: NonNullable<Cms["lyricists"]> = []): Person[] => {
    const of = (p: Project) =>
      p.credits
        .filter((c) => roles.includes(c.role))
        .flatMap((c) => c.name.split(/,| & | and /))
        .map((n) => n.trim())
        .filter(Boolean);
    // credited names first, then admin profiles not (yet) credited on any project
    return [...new Set([...projects.flatMap(of), ...profiles.map((x) => x.name)])].map((name) => {
      const work = projects.filter((p) => of(p).includes(name));
      const pr = profiles.find((x) => x.name === name);
      return {
        slug: slugify(name),
        name,
        kind,
        photo: pr?.photo && { src: pr.photo.src, alt: `Portrait of ${name}`, source: pr.photoSource },
        bio: pr?.bio,
        bioSource: pr?.wikipedia,
        since: pr?.since,
        instagram: pr?.instagram,
        videos: work.flatMap(projectVideos),
        work,
      };
    });
  };
  const lyricists = creditedAs(["Lyrics"], "lyricist", cms.lyricists);
  const composers = creditedAs(["Music", "Composer"], "composer", cms.composers);

  const peopleOf: Record<Kind, Person[]> = { actor: actorsList, singer: singers, lyricist: lyricists, composer: composers };
  return { singers, actorsList, lyricists, composers, peopleOf, castPhotos };
}
export const kindByPath = (path: string) => (Object.keys(kinds) as Kind[]).find((k) => kinds[k].path === path);
