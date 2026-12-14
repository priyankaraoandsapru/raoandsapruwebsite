// Company divisions: header "Divisions" dropdown, /divisions and /divisions/[slug].
// Editable in the admin (Divisions): the admin's list wins, and each item keeps the extra sections defined here
// for the same slug (offices, facility tabs, highlights…), which stay in code.
// Draft copy written for Rao & Sapru: every division page shows a "to be confirmed" label until the company signs it off.
// Sections after the overview are optional; a division shows only the ones it has.

import type { CmsDivision } from "./cmsContent";

type Pic = { src: string; alt: string };

export type CompanyDivision = {
  slug: string;
  title: string;
  image: string; // hero background
  heroFilms?: string[]; // project slugs shown as posters over the hero, like a release wall
  heroGrid?: "catalogue" | "talent"; // greyscale wall behind the title: project stills or talent portraits
  intro: string;
  overview: string[];
  contacts: string[]; // "Point of Contact": roles until the company names people
  services: string[];
  link?: { href: string; label: string; note?: string };
  overviewButton?: false; // simple pages keep the only Contact Us at the bottom
  contactEmail?: boolean; // show the general enquiries address under Point of Contact
  footnote?: { text: string; strong: string; href: string }; // centred "for more on X, click here" line
  filmSets?: { title: string; slugs: string[] }[]; // project slugs from data/projects
  talent?: boolean; // "Our Talent" grid of the RSF Talents roster
  socials?: boolean; // "Connect with us" row
  heroLogo?: string; // logo + label badge over the hero photo
  heroHeadline?: { kicker: string; heading: string }; // show-style hero: big headline instead of the title bar
  badge?: string; // label under the logo in the overview (defaults to the title)
  overviewTitle?: string | false; // false = no heading (show pages)
  readMore?: number; // show only the first N overview paragraphs, the rest behind "Read more"
  writeIn?: string; // "To explore …, write in to <email>"
  pointOfContact?: false;
  subnav?: boolean; // bar of in-page links under the hero
  notices?: { title: string; text: string[]; button?: { label: string; href: string } }[];
  steps?: { title: string; intro: string; items: { title: string; text: string }[] };
  testimonials?: boolean; // section kept with a pending note until real quotes are collected
  noCta?: boolean;
  gallery?: { title: string; shots: Pic[] }; // large frame + thumbnails
  highlights?: { title: string; items: (Pic & { text: string })[] };
  offices?: { title: string; items: { name: string; lines: string[] }[] };
  facilities?: { title: string; items: { name: string; detail: string[]; src?: string }[] }[];
  photos?: { title: string; items: Pic[] };
  banner?: { title: string; src: string; heading: string; text: string };
};

const journey = (n: number[], alt: string): Pic[] => n.map((i) => ({ src: `/journey/${String(i).padStart(2, "0")}.webp`, alt }));
const tbc = "Partner: to be confirmed";
const hq = ["Rao & Sapru Films Pvt. Ltd.", "Mumbai, Maharashtra", "Address: to be confirmed"];

export const builtinDivisions: CompanyDivision[] = [
  {
    slug: "film-production",
    title: "Film Production",
    image: "/samples/camera.jpg",
    intro: "Stories developed, shot and finished in-house, from the first draft to the final grade.",
    overview: [
      "Rao & Sapru Films has an in-house production team that takes every project from script to screen: development, budgeting, casting, scheduling, the shoot and post-production all run under one roof, directed by Radhika Rao and Vinay Sapru.",
      "Over the years the company has made feature films, hundreds of music videos, television commercials and live shows, working with leading stars, labels and brands. Every production carries the same attention to look, performance and music.",
      "Alongside our own work we offer line production for visiting Indian and international crews, handling permissions, locations, local crew and equipment across India.",
      "The plan ahead is to make more films every year, each in a different genre, each made to the standard audiences expect from the Rao & Sapru name.",
    ],
    contacts: ["Ms. Radhika Rao (Director & Co-founder)", "Mr. Vinay Sapru (Director & Co-founder)"],
    services: ["Feature films", "Music videos", "Line production", "Location scouting", "Budgeting & scheduling"],
    gallery: { title: "Shooting Locations", shots: journey([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "On location with Rao & Sapru Films") },
    highlights: {
      title: "Quality of Production",
      items: [
        { src: "/work/yaariyan-2.webp", alt: "Yaariyan 2", text: "Our films stand out for their look, their music and the way they are shot, with songs that stay with audiences long after release." },
        { src: "/work/sanam-teri-kasam.webp", alt: "Sanam Teri Kasam", text: "Love stories are what we shoot best: intimate, musical and made for the big screen." },
        { src: "/work/dabangg-3-songs.webp", alt: "Dabangg 3 songs", text: "Song picturisations for some of the biggest films in Hindi cinema, staged on a scale few music-video teams attempt." },
      ],
    },
    link: { href: "/films", label: "See our films" },
  },
  {
    slug: "film-distribution-india",
    title: "Film Distribution – India",
    image: "/work/posters-collage.webp",
    heroFilms: ["yaariyan-2", "sanam-teri-kasam", "i-love-ny", "lucky-no-time-for-love"],
    intro: "Getting our films, and films we believe in, onto screens across the country.",
    overview: [
      "The domestic distribution team plans release dates, screen counts and territory strategy for every Rao & Sapru release, working with exhibitors and circuits to give each film the right start in cinemas.",
      "Apart from our own productions, we take on films from independent producers whose work fits our audience, bringing them the same release planning and marketing we give our own titles.",
      "We release in Hindi and in dubbed versions for audiences across the country, and plan each language release with its own campaign.",
    ],
    contacts: ["Head – Distribution (to be confirmed)"],
    services: ["Theatrical release planning", "Exhibitor relations", "Territory sales", "Acquisitions"],
    filmSets: [{ title: "Latest Films", slugs: ["yaariyan-2", "sanam-teri-kasam", "i-love-ny", "lucky-no-time-for-love"] }],
    offices: {
      title: "Distribution Territories",
      items: [
        { name: "Mumbai", lines: ["Maharashtra, Gujarat, Goa", tbc] },
        { name: "Delhi – UP", lines: ["Delhi, Uttar Pradesh, Uttarakhand", tbc] },
        { name: "East Punjab", lines: ["Punjab, Haryana, Himachal Pradesh, J&K", tbc] },
        { name: "Rajasthan", lines: ["Rajasthan", tbc] },
        { name: "Central India", lines: ["Madhya Pradesh, Chhattisgarh", tbc] },
        { name: "East", lines: ["West Bengal, Bihar, Jharkhand, Odisha, Assam", tbc] },
        { name: "South", lines: ["Karnataka, Andhra Pradesh, Telangana, Tamil Nadu, Kerala", tbc] },
        { name: "Head Office", lines: hq },
      ],
    },
  },
  {
    slug: "film-distribution-international",
    title: "Film Distribution – International",
    image: "/samples/city-motion.jpg",
    heroFilms: ["i-love-ny", "yaariyan-2", "sanam-teri-kasam", "lucky-no-time-for-love"],
    intro: "Indian stories for audiences around the world.",
    overview: [
      "The international team takes Rao & Sapru films and music to overseas audiences, releasing in key markets for Indian cinema and working with partners on subtitled and dubbed versions.",
      "Alongside theatrical releases, the team handles music and home entertainment for overseas territories, and looks for new markets where Indian films can find an audience.",
      "We represent our catalogue at international film markets and festivals, to reach wider audiences and to meet partners for future films.",
    ],
    contacts: ["Head – International Distribution (to be confirmed)"],
    services: ["Overseas theatrical release", "Festivals & film markets", "Subtitling & dubbing", "Territory partnerships"],
    filmSets: [{ title: "Latest Films Released Overseas", slugs: ["i-love-ny", "yaariyan-2", "sanam-teri-kasam"] }],
    gallery: { title: "Gallery", shots: journey([11, 12, 13, 14, 15, 16], "Rao & Sapru Films at premieres and events") },
    offices: {
      title: "International Markets",
      items: [
        { name: "India (Mumbai)", lines: hq },
        { name: "United Kingdom", lines: [tbc] },
        { name: "USA & Canada", lines: [tbc] },
        { name: "UAE & Middle East", lines: [tbc] },
        { name: "Australia & New Zealand", lines: [tbc] },
      ],
    },
  },
  {
    slug: "studios",
    title: "RSF Studios",
    image: "/work/studio.webp",
    intro: "Shooting floors, sound stages and recording rooms for our productions and yours.",
    overview: [
      "RSF Studios gives productions a place to shoot, record and finish. Floors and sets are available for films, commercials and music videos, with grip, lighting and camera support on hand.",
      "The audio wing is used for songs, background scores and dubbing, and is open to outside artists and producers.",
      "The talent and tools offered to film and music makers are kept up to date, with a team of technicians who know every corner of the floor.",
      "Customer service and the comfort of every crew and artist who works here come first.",
    ],
    contacts: ["Studio Manager (to be confirmed)"],
    services: ["Shooting floors", "Set construction", "Recording & dubbing", "Equipment hire"],
    facilities: [
      {
        title: "Facilities",
        items: [
          { name: "Rehearsal Hall", detail: ["A large hall for rehearsing songs, dance numbers and events."], src: "/samples/sangeet-night.jpg" },
          { name: "Make-up Room", detail: ["Make-up and hair rooms for cast and dancers."], src: "/samples/founder-story.jpg" },
          { name: "Producer's Room", detail: ["A private office for producers and directors during the shoot."], src: "/samples/cinematographer.jpg" },
          { name: "Artists' Lounge", detail: ["A quiet lounge for artists between shots."], src: "/samples/midnight-session.jpg" },
        ],
      },
    ],
    photos: { title: "Photo Gallery", items: [{ src: "/work/studio.webp", alt: "RSF Studios" }, { src: "/samples/midnight-session.jpg", alt: "Audio wing" }] },
    banner: { title: "Made @ RSF Studios", src: "/work/dabangg-3-songs.webp", heading: "Songs for the big screen", text: "Song shoots for some of the biggest Hindi films have been staged and finished by the Rao & Sapru team." },
  },
  {
    slug: "post-production-vfx",
    title: "Post-Production & VFX",
    image: "/samples/cinematographer.jpg",
    intro: "Edit, colour, sound and visual effects that finish the picture.",
    overview: [
      "The post-production and VFX team edits, grades, mixes and finishes every Rao & Sapru production, and takes on outside work from feature films to 15-second spots.",
      "Capabilities include editing, colour grading, sound design, compositing, matte painting, titles and motion graphics, so the director stays close to every shot until delivery.",
      "Beyond our own films and music videos, the team delivers visual effects and finishing for television and advertising.",
      "We work as a partner from the idea onwards, helping makers plan shots that are practical, efficient and look their best on screen.",
    ],
    contacts: ["Head of Post-Production (to be confirmed)"],
    services: ["Editing", "Colour grading", "Sound design & mix", "VFX & compositing", "Titles & motion graphics"],
    link: { href: "/work", label: "See our work", note: "For more details visit:" },
  },
  {
    slug: "entertainment",
    title: "RSF Entertainment",
    image: "/samples/midnight-session.jpg",
    heroFilms: ["yaariyan-2", "sanam-teri-kasam", "dabangg-3-songs", "prem-ratan-dhan-payo-songs"],
    intro: "Films, series and music made for streaming, television and the big screen.",
    overview: [
      "RSF Entertainment is the content division of Rao & Sapru Films, dedicated to developing and producing stories (films, series and music) for Indian and international audiences, on any screen they choose.",
      "The division grows out of the company's work across feature films and hundreds of music videos, including song picturisations for some of the biggest Hindi films of recent years.",
      "Ahead, RSF Entertainment is developing web series, television shows and original formats with writers and new directors, and co-producing with platforms that want our production and music strengths behind their shows.",
    ],
    contacts: ["Head – Content (to be confirmed)"],
    services: ["Feature films", "Web series", "TV shows & specials", "Original formats", "Co-productions"],
    overviewButton: false,
    filmSets: [
      { title: "Films", slugs: ["yaariyan-2", "sanam-teri-kasam", "i-love-ny", "lucky-no-time-for-love"] },
      { title: "Music Videos", slugs: ["dabangg-3-songs", "prem-ratan-dhan-payo-songs", "jai-ho-songs", "dabangg-2-songs"] },
    ],
    socials: true,
  },
  {
    slug: "marketing",
    title: "Marketing",
    image: "/samples/promo-campaign.jpg",
    intro: "Positioning every film, song and artist for the audience it was made for.",
    overview: [
      "An audience's most valuable currency is its time, and it chooses carefully where to spend it. Creating buzz is no longer enough: every release needs a compelling reason for people to watch.",
      "The marketing team plans how each release meets its audience: positioning, trailers and posters, media plans, launch events and the campaign that runs through release.",
      "Creative, media and analytics work together so every rupee spent is measured, and what we learn on one release shapes the next.",
    ],
    contacts: ["Head – Marketing (to be confirmed)"],
    services: ["Campaign strategy", "Trailers & creatives", "Media planning", "Launch events", "Audience analytics"],
    overviewButton: false,
  },
  {
    slug: "merchandising",
    title: "Merchandising",
    image: "/samples/festival-promo.jpg",
    intro: "Products that let audiences take a film or song home.",
    overview: [
      "The merchandising team turns our films, music and characters into products, from apparel and collectibles to limited editions for premieres and live shows.",
      "We work with manufacturers and retail partners, online and offline, and keep every product true to the work it comes from.",
    ],
    contacts: [],
    services: ["Apparel & collectibles", "Limited editions", "Retail partnerships", "E-commerce"],
    overviewButton: false,
    contactEmail: true,
  },
  {
    slug: "licensing",
    title: "Licensing",
    image: "/work/posters-collage.webp",
    heroGrid: "catalogue",
    intro: "Our catalogue of films, songs and footage, licensed for use.",
    overview: [
      "The licensing team protects the Rao & Sapru catalogue (films, songs, scripts, titles, artwork and footage) and licenses it for television, radio, streaming, advertising, events and other films.",
      "Use of any of this material by an individual, a company or a public body needs a licence from Rao & Sapru Films in advance, on commercially acceptable terms. Public performance of our songs in shops, hotels, restaurants and events is licensed too.",
      "If you want to use a song, a clip or a still from our work, write to us with the details of the use and we will come back with terms.",
    ],
    contacts: ["Head – Licensing (to be confirmed)"],
    services: ["Music licensing", "Film & clip licensing", "Broadcast & streaming rights", "Public performance"],
    overviewButton: false,
    footnote: { text: "For more details / information on", strong: "Digital Licensing", href: "/divisions/digital-new-media" },
  },
  {
    slug: "digital-new-media",
    title: "Digital & New Media",
    image: "/samples/city-motion.jpg",
    heroLogo: "RSF Digital",
    badge: "RSF Music",
    intro: "Our channels, our audience, and the platforms where they watch.",
    overview: [
      "Rao & Sapru Films has grown up alongside digital video. Our music videos have found millions of viewers online, and digital has become both how we talk to our audience and an important source of revenue.",
      "The digital division manages the distribution of Rao & Sapru content across every key digital touchpoint: music management on streaming services, films on streaming platforms, digital rights management and the licensing of audio and video, along with building our community and audience on YouTube and social media.",
      "RSF Music, the company's music label, releases songs on all major audio and video streaming platforms in India and overseas.",
      "We stay ready for what comes next, and will keep exploring new formats and platforms as they appear.",
    ],
    contacts: ["Head – Digital & New Media (to be confirmed)"],
    services: ["YouTube & social channels", "Digital music distribution", "Streaming licensing", "Short-form content"],
    overviewButton: false,
  },
  {
    slug: "talent",
    title: "RSF Talent",
    image: "/samples/founder-story.jpg",
    heroGrid: "talent",
    intro: "Representing actors, singers, lyricists and composers.",
    overview: [
      "RSF Talent manages and develops artists across film and music: actors, singers, lyric writers and composers, from first break to established careers.",
      "We find the right projects, endorsements and appearances for each artist, and connect producers and brands with the talent they are looking for.",
    ],
    contacts: ["Head – Talent Management (to be confirmed)"],
    services: ["Artist management", "Casting", "Endorsements", "Appearances"],
    talent: true,
    socials: true,
  },
  {
    slug: "brand-partnerships",
    title: "Brand Partnerships",
    image: "/samples/auto-launch.jpg",
    intro: "Brands woven into stories audiences want to watch.",
    overview: [
      "Brand Partnerships is the division of Rao & Sapru Films that unlocks value for clients, brands and partners across the films, music videos, commercials and live shows we produce, from big-screen song picturisations to content made for digital platforms.",
      "The approach goes beyond one-off in-film or out-of-film placements. We bring together production, digital, distribution, talent, music and live events to create partnerships with the potential to become case studies: in-film and in-song integrations, co-branded campaigns, brand films and music tie-ins. Every partnership is planned with the director and the brand together, so it serves the story as well as the business.",
    ],
    writeIn: "To explore partnerships for your brand, write in to",
    contacts: ["Head – Brand Partnerships (to be confirmed)"],
    services: ["In-film integration", "Co-branded campaigns", "Brand films", "Music tie-ins"],
    overviewButton: false,
  },
  {
    slug: "communications",
    title: "Communications",
    image: "/samples/award-night.jpg",
    intro: "Press, publicity and the story of the company.",
    overview: [
      "The communications team is committed to accurate, honest messaging about the company's projects, talent and ventures.",
      "A lot of work happens behind the camera that is never known unless it is shared. The team presents the work of the Rao & Sapru family (our films, music videos, commercials, live shows and talent) to media across India and around the world, and to everyone inside the company.",
      "Every release is followed closely by press and audiences. Communications makes sure what needs to be known is known, on the right platforms, with clarity and focus, and gives credit to the creative work of the cast and crew.",
      "For RSF Talents, the team helps artists reach audiences and media as their careers grow, presenting a clear image across print, broadcast and digital.",
      "Media queries are welcome and are answered quickly, so information flows correctly and nothing is misread. Journalists can reach the team through the enquiry form.",
    ],
    contacts: ["Head – Communications (to be confirmed)"],
    services: ["Publicity", "Media relations", "Press events", "Corporate communications"],
    overviewButton: false,
  },
  {
    slug: "technical",
    title: "Technical",
    image: "/samples/vision-film.jpg",
    intro: "Mastering, delivery and the technical standards behind every release.",
    overview: [
      "The technical division works with the distribution team to deliver every Rao & Sapru release to cinemas, broadcasters and platforms in India and overseas, coordinating the lab and digital intermediate work that is part of any film's post-production.",
      "The team is digitising our older work and restoring it, so the catalogue can be seen and heard at today's standards and is ready for streaming and broadcast.",
      "Format conversions, transfers and subtitle spotting are handled in-house wherever possible, and stock footage from our shoots is collected and archived for future use.",
      "A well-run archive is the backbone of the company: it lets every department find what it needs, quickly.",
      "The team keeps pace with a field that changes constantly, ready for each new advance in the industry.",
    ],
    contacts: ["Head – Technical Services (to be confirmed)"],
    services: ["Mastering & DCPs", "Platform delivery", "Archiving & restoration", "Quality control"],
    overviewButton: false,
  },
  {
    slug: "live-events",
    title: "Live Events",
    image: "/work/ziryab-musiqa-festival.webp",
    heroHeadline: { kicker: "Live on a grand stage", heading: "Ziryab Musiqa Festival" },
    intro: "Concerts, festivals and stage shows, produced and filmed by Rao & Sapru Films.",
    overview: [
      "Rao & Sapru Films produces live shows the way it makes films: with a director's eye for staging, light and music. Radhika Rao and Vinay Sapru have directed concerts, music festivals and live productions alongside their screen work.",
      "The Ziryab Musiqa Festival (2017) celebrated timeless classical traditions in a production of artistry, passion and creativity on a grand stage. Amazon Mixtape, Season 2 blended genres and artists in a vibrant, eclectic series of live performances.",
      "From concept and booking to stage design and the night itself, the live events team runs every show, and multi-camera crews film it, so each event lives on as a broadcast or a release.",
    ],
    contacts: [],
    pointOfContact: false,
    overviewTitle: false,
    overviewButton: false,
    services: ["Concerts & festivals", "Award nights", "Music launches", "Multi-camera production"],
    link: { href: "https://www.youtube.com/watch?v=Wq59-Am3D4Q", label: "Watch the festival", note: "For more details about the show, watch it on YouTube:" },
    filmSets: [{ title: "Shows", slugs: ["ziryab-musiqa-festival", "amazon-mixtape-season-2"] }],
    gallery: { title: "Gallery", shots: journey([17, 18, 19, 20, 21, 22], "Rao & Sapru Films live events") },
    socials: true,
  },
  {
    slug: "foundation",
    title: "Rao & Sapru Foundation",
    image: "/samples/sangeet-night.jpg",
    heroLogo: "Rao & Sapru Foundation",
    subnav: true,
    intro: "Giving back to the people who make films and music.",
    overviewTitle: "About Us",
    readMore: 2,
    overview: [
      "The Rao & Sapru Foundation is the philanthropic arm of Rao & Sapru Films Pvt. Ltd. It aims to improve the lives of the daily-wage workers and artists of the film and music industry: the crews, dancers, technicians and musicians our work depends on.",
      "The foundation supports their livelihoods with help towards health care, children's education, ration and travel, and backs young filmmakers and musicians with workshops and mentoring from the people who make our work.",
      "Support is planned to be consistent and dignified, delivered through partner organisations and simple processes, so help reaches people when they need it.",
      "In the years ahead the foundation will widen its scope and keep working towards a better future for the daily-wage workers of the industry.",
    ],
    contacts: ["Foundation office (to be confirmed)"],
    pointOfContact: false,
    overviewButton: false,
    services: ["Welfare support", "Education", "Healthcare", "Workshops & mentoring"],
    notices: [
      {
        title: "Enrolment 2027",
        text: [
          "The Rao & Sapru Foundation plans to open enrolment for its support programme, aimed at consistent, dignified help for film and music industry workers facing financial stress, health problems or limited access to essentials.",
        ],
        button: { label: "Enquire about enrolment", href: "/contact" },
      },
    ],
    gallery: { title: "Gallery", shots: journey([23, 24, 25, 26, 27, 28], "Rao & Sapru Films") },
    facilities: [
      {
        title: "Support Programme",
        items: [
          { name: "Education Support", detail: ["Help towards school fees and stationery for workers' children.", "Amounts and eligibility: to be confirmed."], src: "/samples/founder-story.jpg" },
          { name: "Healthcare Support", detail: ["Help with medical bills, check-ups and health camps.", "Amounts and eligibility: to be confirmed."], src: "/samples/cinematographer.jpg" },
          { name: "Ration", detail: ["Monthly ration support for workers' families in need.", "Details: to be confirmed."], src: "/samples/sangeet-night.jpg" },
          { name: "Travel", detail: ["Help with travel costs to reach work, treatment or home.", "Details: to be confirmed."], src: "/samples/city-motion.jpg" },
        ],
      },
    ],
    steps: {
      title: "How to Apply",
      intro: "Steps to join the support programme (process to be confirmed).",
      items: [
        { title: "Step 1", text: "Contact the foundation through the enquiry form or by email." },
        { title: "Step 2", text: "Share your name, phone number and proof of work in the film or music industry." },
        { title: "Step 3", text: "Verify your details with the foundation team." },
        { title: "Step 4", text: "Receive your membership and start claiming support." },
      ],
    },
    testimonials: true,
    socials: true,
  },
];

const paragraphs = (t?: string) => (t ?? "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
// on-site paths or web links only (the admin's "Button link" is free text)
const safeHref = (u?: string) => (u && /^(\/(?!\/)|https?:\/\/)/i.test(u.trim()) ? u.trim() : undefined);
const lines = (t?: string) => (t ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

/** The divisions to show: the admin's list (in admin order) merged with the code-only sections, or the built-in list. */
export function divisionsFrom(admin?: CmsDivision[]): CompanyDivision[] {
  if (!admin?.length) return builtinDivisions;
  return admin.map((a) => {
    const base = builtinDivisions.find((d) => d.slug === a.slug);
    return {
      ...base, // sections that stay in code
      slug: a.slug,
      title: a.title,
      image: a.image?.src ?? base?.image ?? "/samples/camera.jpg",
      intro: a.intro,
      overview: paragraphs(a.overview),
      contacts: lines(a.contacts),
      services: lines(a.services),
      heroLogo: a.heroLogo,
      badge: a.badge,
      writeIn: a.writeIn,
      contactEmail: !!a.contactEmail,
      socials: !!a.socials,
      overviewButton: a.hideContactButton ? false : undefined,
      link: safeHref(a.linkUrl) ? { href: safeHref(a.linkUrl)!, label: a.linkLabel || "Learn more", note: a.linkNote } : undefined,
      gallery: a.gallery?.length ? { title: a.galleryTitle || "Gallery", shots: a.gallery.map((g) => ({ src: g.src, alt: g.alt || a.title })) } : undefined,
    };
  });
}

export const divisionBySlug = (divisions: CompanyDivision[], slug: string) => divisions.find((d) => d.slug === slug);
