// Project types and helpers. The projects themselves (films, songs, promos, live events) are edited in the admin.

export const categories = [
  { id: "feature-films", label: "Feature Films" },
  { id: "music-videos", label: "Music Videos & Feature Film Songs" },
  { id: "commercials", label: "TV Commercials & Ad Films" },
  { id: "corporate", label: "Corporate Films" },
  { id: "live-events", label: "Live Events" },
  { id: "promo", label: "Promo Videos" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

// RSF Music song types: each has its own page at /music/<slug>.
// A song's type (set per project in the admin)
export type GenreId = "love" | "dance" | "devotional" | "punjabi-shabad";
// The RSF Music pages by song type; love and dance songs share one page
export const genres = [
  { id: "love-dance", slug: "love-dance-songs", label: "Love & Dance Songs", match: ["love", "dance"] },
  { id: "devotional", slug: "devotional-songs", label: "Devotional Songs", match: ["devotional"] },
  { id: "punjabi-shabad", slug: "punjabi-shabad-gurbani", label: "Punjabi Shabad / Gurbani", match: ["punjabi-shabad"] },
] as const satisfies readonly { id: string; slug: string; label: string; match: readonly GenreId[] }[];
export type Genre = (typeof genres)[number];

// "Our Classics": songs listed in the admin's Classic Songs, by type; bhajans also show on Devotional Songs
export const classicKinds = [
  { id: "pop", slug: "pop-songs", label: "Pop Songs" },
  { id: "ghazal", slug: "ghazals", label: "Ghazals" },
  { id: "remix", slug: "remixes", label: "Remixes" },
  { id: "bhajan", slug: "bhajans", label: "Bhajans" },
] as const;
export type ClassicKind = (typeof classicKinds)[number]["id"];
export type Classic = { title: string; kind: ClassicKind; artists?: string; youtubeId?: string; about?: string };
export const classicSlug = (c: Pick<Classic, "title">) => c.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const classicUrl = (c: Pick<Classic, "title" | "kind">) => `/music/classics/${classicKinds.find((k) => k.id === c.kind)?.slug}/${classicSlug(c)}`;

export type Credit = { role: string; name: string };
export type Img = { src: string; alt: string; width: number; height: number };

export type Project = {
  slug: string;
  title: string;
  category: CategoryId;
  genre?: GenreId; // music only
  year?: number;
  logline: string; // one line for cards
  synopsis: string;
  role?: string; // the company's role on the project
  credits: Credit[];
  officialUrl?: string; // official trailer / video link
  trailer?: string; // YouTube id of the official trailer, embedded on the detail page
  videos?: { title: string; url: string }[]; // song-by-song links, e.g. feature-film songs
  image?: Img;
  gallery: Img[];
  featured?: boolean;
  homePromo?: boolean; // in the home page "Songs" strip
  homeCaption?: string; // its line above the title there (else the strip's default caption)
  about?: string; // background text (e.g. the film's Wikipedia introduction), paragraphs separated by a blank line
  aboutTitle?: string;
  aboutUrl?: string;
};

export const categoryLabel = (id: CategoryId) => categories.find((c) => c.id === id)!.label;
export const isCategory = (v: string | null): v is CategoryId => categories.some((c) => c.id === v);
export const getProject = (projects: Project[], slug: string) => projects.find((p) => p.slug === slug);
export const relatedProjects = (projects: Project[], p: Project, n = 8) => {
  const same = projects.filter((x) => x.slug !== p.slug && x.category === p.category);
  const others = projects.filter((x) => x.slug !== p.slug && x.category !== p.category && x.featured);
  return [...same, ...others].slice(0, n);
};

// The two divisions behind the home page's doors: /films and /music (RSF Music).
export const divisions = {
  films: ["feature-films", "commercials", "corporate"],
  music: ["music-videos", "live-events", "promo"],
} as const satisfies Record<string, readonly CategoryId[]>;
export const divisionProjects = (projects: Project[], d: keyof typeof divisions) =>
  projects.filter((p) => (divisions[d] as readonly CategoryId[]).includes(p.category));

// YouTube id from a watch / youtu.be URL (bit.ly and playlists without v= give undefined).
export const youtubeId = (url: string) => url.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1];

// Every embeddable video of a project, trailer first.
export const projectVideos = (p: Project) =>
  [
    ...(p.trailer ? [{ title: `${p.title}: Official Trailer`, id: p.trailer }] : []),
    ...(p.officialUrl ? [{ title: p.title, id: youtubeId(p.officialUrl) }] : []),
    ...(p.videos ?? []).map((v) => ({ title: v.title, id: youtubeId(v.url) })),
  ].filter((v): v is { title: string; id: string } => !!v.id);

export const castOf = (p: Project) =>
  p.credits
    .filter((c) => c.role === "Cast")
    .flatMap((c) => c.name.split(","))
    .map((n) => n.trim())
    .filter(Boolean);

// Three HD frames YouTube publishes for every video, used as "shots" in the galleries.
export const videoStills = (videos: { title: string; id: string }[]) =>
  videos.flatMap((v) => [1, 2, 3].map((n) => ({ src: `https://i.ytimg.com/vi/${v.id}/maxres${n}.jpg`, alt: `Still from ${v.title}` })));

export const genreProjects = (projects: Project[], g: Genre) => projects.filter((p) => p.genre && (g.match as readonly string[]).includes(p.genre));
