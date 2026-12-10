// Everyone with a talent page: RSF Music's singers (talent.ts) and the actors in Rao & Sapru work (actors.ts).
import { actors } from "./actors";
import { castPhotos } from "./cast";
import { castOf, projectVideos, projects, youtubeId, type Project } from "./projects";
import { talent } from "./talent";

export type Person = {
  slug: string;
  name: string;
  kind: "singer" | "actor";
  photo?: { src: string; alt: string; width?: number; height?: number; source?: string };
  bio?: string;
  bioSource?: string; // where the bio text comes from, credited on the page
  since?: number;
  instagram?: string;
  videos: { title: string; id: string }[]; // shot with Rao & Sapru
  work: Project[]; // Rao & Sapru projects they appear in
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const singers: Person[] = talent.map((t) => ({
  slug: slugify(t.name),
  name: t.name,
  kind: "singer",
  photo: t.image,
  bio: t.bio,
  since: t.since,
  instagram: t.instagram,
  videos: (t.videos ?? []).map((v) => ({ title: v.title, id: youtubeId(v.url) })).filter((v): v is { title: string; id: string } => !!v.id),
  work: [],
}));

// Every actor named in a project's cast, in order of first appearance.
const castNames = [...new Set(projects.flatMap(castOf))];
export const actorsList: Person[] = castNames.map((name) => {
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

export const getSinger = (slug: string) => singers.find((p) => p.slug === slug);
export const getActor = (slug: string) => actorsList.find((p) => p.slug === slug);
