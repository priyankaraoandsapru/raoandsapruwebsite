// Brand and navigation. Contact details and every other piece of content are edited in the admin.

export const site = {
  name: "Rao & Sapru Films",
  legalName: "Rao & Sapru Films Pvt. Ltd.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.raoandsapru.com",
  description:
    "Rao & Sapru Films is a production house co-founded by directors Radhika Rao and Vinay Sapru, creating feature films, music videos, TV commercials and live events.",
  logo: {
    src: "/brand/logo.png",
    // the division pages use the other artwork the company supplied
    divisionSrc: "/brand/logo-division.png",
    width: 400,
    height: 400,
    alt: "Rao & Sapru Films logo",
  },
} as const;

// Home page "Our New Release" video, edited in the admin ("New Release Videos").
export type NewRelease = {
  youtubeId: string;
  title: string;
  previous?: { title: string; youtubeId: string }[]; // left of the big player: earlier releases
  more?: { title: string; youtubeId: string }[]; // right of the big player
  pages?: Record<string, string>; // YouTube id → the song's page, for every release that has one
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
  { href: "/music/love-dance-songs", label: "Love & Dance Songs" },
  { href: "/music/classics", label: "Classic Songs" },
  { href: "/music/devotional-songs", label: "Devotional Songs" },
  { href: "/music/punjabi-shabad-gurbani", label: "Punjabi Shabad / Gurbani" },
  { href: "/music/journey", label: "Journey" },
];
const talents = [
  { href: "/artists/actors", label: "Actors" },
  { href: "/artists/singers", label: "Singers" },
  { href: "/artists/superstars", label: "Superstars" },
];

// Header menus: inside a division the header shows its own pages; the home menu links the three divisions and
// the company Divisions (its dropdown lists the current division pages, passed in from the layout).
export const divisionNav: Record<Division, NavItem[]> = { films, music, talents };
export const homeNav = (divisionLinks: NavLink[]): NavItem[] => [
  { href: "/films", label: "Rao & Sapru Films" },
  { href: "/music", label: "RSF Music" },
  { href: "/artists", label: "RSF Artists" },
  { href: "/divisions", label: "Divisions", children: divisionLinks },
  { href: "/contact", label: "Contact Us" },
];

// Footer "Explore": one column per division.
export const footerNav = [
  { title: "Rao & Sapru Films", href: "/films", links: films },
  { title: "RSF Music", href: "/music", links: music },
  { title: "RSF Artists", href: "/artists", links: talents },
];


// Social links, edited in the admin ("Social Links").
export type Social = { label: string; href: string; name?: string; icon?: { src: string }; color?: string };
