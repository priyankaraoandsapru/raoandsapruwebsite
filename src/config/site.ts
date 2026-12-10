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
  // Home page "Our New Release" video (YouTube id = the part after youtu.be/ or ?v= in the URL).
  newRelease: {
    youtubeId: "Qa38JZ82Kck",
    title: "Monster & Dulhan · Ye Raat Khaas Hai",
  },
} as const;

const shared = [
  { href: "/about", label: "About" },
  { href: "/journey", label: "Journey" },
  { href: "/commercials", label: "Commercial" },
  { href: "/talent", label: "Talent" },
  { href: "/contact", label: "Contact Us" },
] as const;

export type Division = "films" | "music";

// Header menus. Inside Films, Journey and Talent show the films' stories and actors;
// inside RSF Music they show the songs' stories and the singers.
const forDivision = (d: Division) => [
  { href: `/${d}`, label: d === "films" ? "Films" : "Music" },
  { href: "/about", label: "About" },
  { href: `/${d}/journey`, label: "Journey" },
  { href: "/commercials", label: "Commercial" },
  { href: `/${d}/talent`, label: "Talent" },
  { href: "/contact", label: "Contact Us" },
];

export const divisionNav = {
  films: forDivision("films"),
  music: forDivision("music"),
  home: [{ href: "/films", label: "Films" }, { href: "/music", label: "Music" }, ...shared],
};

// Footer: every page.
export const nav = [
  { href: "/films", label: "Films" },
  { href: "/music", label: "RSF Music" },
  ...shared.slice(0, 4),
  { href: "/work", label: "All Work" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact Us" },
] as const;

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
export const socials: { label: string; href: string }[] = [
  { label: "YouTube", href: "https://www.youtube.com/@raosapru" },
  { label: "Instagram", href: "https://www.instagram.com/sapruandrao/" },
  { label: "Facebook", href: "https://www.facebook.com/raoandsapru/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/rao-sapru-films-pvt-ltd/" },
  { label: "X", href: "https://x.com/SapruAndRao" },
];
