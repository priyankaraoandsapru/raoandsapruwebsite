// Single source of truth for brand, navigation and contact details.
// Every value marked `approved: false` must be confirmed by the company before launch (see CONTENT_NEEDED.md).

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

// Home page "Our New Release" video (YouTube id = the part after youtu.be/ or ?v= in the URL).
// The admin's "New Release Videos" replaces it (see getData).
export type NewRelease = {
  youtubeId: string;
  title: string;
  previous?: { title: string; youtubeId: string }[]; // left of the big player: earlier releases
  promoImages?: { src: string; alt?: string }[]; // right of the big player (empty = frames from the video)
};
export const builtinNewRelease: NewRelease = {
  youtubeId: "Qa38JZ82Kck",
  title: "Monster & Dulhan · Ye Raat Khaas Hai",
  previous: [
    { title: "Naina Lade Ke · Dabangg 3", youtubeId: "33kMv2VsD2c" },
    { title: "Dagabaaz Re · Dabangg 2", youtubeId: "0KozfDYK1EU" },
  ],
  promoImages: [],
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

export const contact = {
  approved: false, // flip to true once the company confirms which channels go public
  phones: [
    { label: "+91 77770 84537", tel: "+917777084537" },
    { label: "+91 98200 34537", tel: "+919820034537" },
  ],
  emails: [
    { label: "General enquiries", address: "raoandsapru2016@gmail.com" },
    { label: "Vinay Sapru", address: "vinayasapru@gmail.com" },
    { label: "Radhika Rao", address: "radhikaj.rao25@gmail.com" },
  ],
  address: "", // office address not supplied
} as const;

// Official channels, as linked from the old site's footer. Empty href = not rendered.
// The old site also links two other YouTube channels (@raosaprumusicsnfilms and channel/UC0KWv6q1mZMGjY4vUXJ0sDA);
// the company should confirm which one is canonical.
export type Social = { label: string; href: string; name?: string; icon?: { src: string }; color?: string };
export const builtinSocials: Social[] = [
  { label: "YouTube", href: "https://www.youtube.com/@raosapru" },
  { label: "Instagram", href: "https://www.instagram.com/sapruandrao/" },
  { label: "Facebook", href: "https://www.facebook.com/raoandsapru/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/rao-sapru-films-pvt-ltd/" },
  { label: "X", href: "https://x.com/SapruAndRao" },
];
