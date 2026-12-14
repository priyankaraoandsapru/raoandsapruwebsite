// Brand and navigation. Contact details and every other piece of content are edited in the admin.

export const site = {
  name: "Rao & Sapru Films",
  legalName: "Rao & Sapru Films Pvt. Ltd.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.raoandsapru.com",
  description:
    "Rao & Sapru Films is a production house co-founded by directors Radhika Rao and Vinay Sapru, creating feature films, music videos, TV commercials and live events.",
  logo: {
    // shortcut: 124×124 raster pulled from the brief, swap for the SVG/hi-res master when supplied
    src: "/brand/logo-temp.png",
    width: 124,
    height: 124,
    alt: "Rao & Sapru Films logo",
  },
} as const;

// Home page "Our New Release" video, edited in the admin ("New Release Videos").
export type NewRelease = {
  youtubeId: string;
  title: string;
  previous?: { title: string; youtubeId: string }[]; // left of the big player: earlier releases
  promoImages?: { src: string; alt?: string }[]; // right of the big player (empty = frames from the video)
};

export type Division = "films" | "music" | "talents";
export type NavLink = { href: string; label: string };
export type NavItem = NavLink & { children?: NavLink[] };

const films = [
  { href: "/films", label: "Story" },
  { href: "/films/cast", label: "Cast" },
  { href: "/films/journey", label: "Journey" },
  { href: "/commercials", label: "Commercial" },
];
const music = [
  { href: "/music/love-songs", label: "Love Songs" },
  { href: "/music/dance-songs", label: "Dance Songs" },
  { href: "/music/devotional-songs", label: "Devotional Songs" },
  { href: "/music/punjabi-shabad-gurbani", label: "Punjabi Shabad / Gurbani" },
  { href: "/music/journey", label: "Journey" },
];
const talents = [
  { href: "/talents/actors", label: "Actors" },
  { href: "/talents/singers", label: "Singers" },
  { href: "/talents/lyricists", label: "Lyric Writers" },
  { href: "/talents/composers", label: "Composers" },
];

// Header menus: inside a division the header shows its own pages; the home menu links the three divisions and
// the company Divisions (its dropdown lists the current division pages, passed in from the layout).
export const divisionNav: Record<Division, NavItem[]> = { films, music, talents };
export const homeNav = (divisionLinks: NavLink[]): NavItem[] => [
  { href: "/films", label: "Rao & Sapru Films" },
  { href: "/music", label: "RSF Music" },
  { href: "/talents", label: "RSF Talents" },
  { href: "/divisions", label: "Divisions", children: divisionLinks },
  { href: "/contact", label: "Contact Us" },
];

// Footer "Explore": one column per division.
export const footerNav = [
  { title: "Rao & Sapru Films", href: "/films", links: films },
  { title: "RSF Music", href: "/music", links: music },
  { title: "RSF Talents", href: "/talents", links: talents },
];


// Social links, edited in the admin ("Social Links").
export type Social = { label: string; href: string; name?: string; icon?: { src: string }; color?: string };
