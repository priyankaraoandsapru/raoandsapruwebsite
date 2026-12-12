// Editorial copy. Text marked SAMPLE was written to fill the layout and must be approved or replaced before launch
// (tracked in CONTENT_NEEDED.md).
import { cms } from "./cmsContent";
import type { Img } from "./projects";

export const hero = {
  // Draft copy from the brief; keep editable.
  headline: "Stories That Stay.",
  sub: "Feature films, music videos, commercials and live events, directed and produced by Radhika Rao and Vinay Sapru. Making chart-topping videos since 1990.",
};

export const intro = {
  heading: "A director-led production house",
  body: "Rao & Sapru Films Pvt. Ltd. is a media company co-founded by Radhika Rao & Vinay Sapru, specialising in writing, directing and producing movies, TV series, advertising films (TVCs), music videos and live events. It has produced and/or directed 4 feature films and over 200 songs, song videos, TV commercials, events and multi-camera shoots.",
  // From the old Bio page.
  more: "The founder team is a rare mix of top-end media and financial talent, with consistency in their creative endeavours: an end-to-end media production house that spans the entire spectrum from content creation to content production to content aggregation.",
};

// Numbers stated on the old public site (home, Bio and Our Journey pages).
export const impact = {
  approved: true,
  stats: [
    { value: "200+", label: "Songs, song videos, TVCs, events & multi-camera shoots" },
    { value: "4", label: "Feature films produced and/or directed" },
    { value: "1.8B", label: "YouTube views for Vaaste, India's No.1 song" },
    { value: "1990", label: "Making chart-topping videos since" },
  ],
};

// Bios built only from facts on the old site (Bio and Our Journey pages); replace with approved biographies when supplied.
type Founder = {
  name: string;
  role: string;
  summary: string;
  bio?: string;
  portrait: Img;
  imdb?: string;
  instagram?: string;
  linkedin?: string;
};

export const founders: Founder[] = cms.team ?? [
  {
    name: "Radhika Rao",
    role: "Director & Co-founder",
    // Short card text; every fact is from the old site (Feature Films, Bio and Our Journey pages).
    summary:
      "Co-writer and director of Sanam Teri Kasam, and half of the duo behind 200+ hit songs, from Nusrat Fateh Ali Khan's Kinna Sohna to Vaaste, India's No.1 song.",
    bio: "Radhika Rao co-founded Rao & Sapru Films and directs alongside Vinay Sapru. Together they launched with Nusrat Fateh Ali Khan's 'Kinna Sohna' and went on to direct over 200 songs, among them Kaanta Laga, Yaad Piya Ki Aane Lagi, Vaaste and Lut Gaye, Salman Khan's 'Naina' songs for the Dabangg films, and the feature films Lucky: No Time for Love, I Love NY, Sanam Teri Kasam (which she co-wrote) and Yaariyan 2.",
    portrait: { src: "/team/radhika-rao.webp", alt: "Portrait of Radhika Rao", width: 700, height: 700 },
    imdb: "https://www.imdb.com/name/nm1840921/",
    // shortcut: the duo's shared Instagram and the company LinkedIn; swap in personal profiles when supplied
    instagram: "https://www.instagram.com/sapruandrao/",
    linkedin: "https://www.linkedin.com/company/rao-sapru-films-pvt-ltd/",
  },
  {
    name: "Vinay Sapru",
    role: "Director & Co-founder",
    summary:
      "Best Director honours from MTV, Zee Cinema, Screen Videocon and Channel V, and director of Salman Khan's Dabangg songs and international promos for Bon Jovi and Boyzone.",
    bio: "Vinay Sapru co-founded Rao & Sapru Films and directs alongside Radhika Rao. The duo are among the few directors to have worked with Lata Mangeshkar, Asha Bhosle and Jagjit Singh, directed international promos for Bon Jovi & Demi Moore, Boyzone and All Saints, and won Best Director honours from MTV, Zee Cinema, Screen Videocon and Channel V.",
    portrait: { src: "/team/vinay-sapru.png", alt: "Portrait of Vinay Sapru", width: 509, height: 509 },
    imdb: "https://www.imdb.com/name/nm1066482/",
    // shortcut: the duo's shared Instagram and the company LinkedIn; swap in personal profiles when supplied
    instagram: "https://www.instagram.com/sapruandrao/",
    linkedin: "https://www.linkedin.com/company/rao-sapru-films-pvt-ltd/",
  },
];

// SAMPLE
export const philosophy = [
  {
    title: "Story before spectacle",
    body: "Every project starts with one question: what should the audience feel? Technique, scale and style follow from that answer.",
  },
  {
    title: "Music is a character",
    body: "Decades of music videos taught us that a song can carry a story on its own. We cut, light and stage to the rhythm of the music.",
  },
  {
    title: "Directors on set",
    body: "Radhika and Vinay direct personally. Clients work with the people making creative decisions, not layers of hand-offs.",
  },
];

// SAMPLE process steps
export const process = [
  { step: "Develop", body: "Concept, script, treatment and mood boards shaped with you." },
  { step: "Prepare", body: "Casting, locations, crew, scheduling and a clear budget." },
  { step: "Shoot", body: "Single- or multi-camera production led by the directors on set." },
  { step: "Finish", body: "Edit, colour, sound and delivery for cinema, TV, stream and social." },
];

// Services described on the current site. Confirm availability before launch.
export const services = [
  {
    id: "film",
    title: "Film Production",
    body: "Writing, directing and producing feature films and TV series.",
    detail:
      "From the first draft of a script to the final mix, we develop and produce feature films and series with the directors involved at every stage.",
    deliverables: ["Script development", "Direction", "Line production", "Post-production supervision"],
    image: "/samples/projector.jpg",
  },
  {
    id: "music",
    title: "Music Videos",
    body: "Music videos and feature-film song sequences, from concept to final grade.",
    detail:
      "Song sequences for films and independent music videos, from concept to choreography, shoot and grade, made to be watched again and again.",
    deliverables: ["Concept & treatment", "Choreography coordination", "Shoot", "Edit & colour"],
    image: "/samples/maine-payal.jpg",
  },
  {
    id: "commercials",
    title: "TV Commercials & Ad Films",
    body: "Advertising films and TVCs for brands.",
    detail:
      "Broadcast commercials and digital ad films with the craft of cinema and the clarity a brand needs, including cut-downs for every platform.",
    deliverables: ["Creative development", "TVC production", "Digital cut-downs", "Product & lifestyle shoots"],
    image: "/samples/auto-launch.jpg",
  },
  {
    id: "corporate",
    title: "Corporate & Promo Films",
    body: "Corporate films and promotional videos.",
    detail:
      "Brand films, founder stories, film promos and campaign videos that make a message clear and memorable.",
    deliverables: ["Brand films", "Documentary portraits", "Trailers & promos", "Social campaigns"],
    image: "/samples/vision-film.jpg",
  },
  {
    id: "events",
    title: "Live Events & Multi-camera",
    body: "Live events and multi-camera shoots.",
    detail:
      "Concerts, celebrations and award nights: show direction, staging and multi-camera capture, delivered live or as a cinematic highlight film.",
    deliverables: ["Show direction", "Multi-camera capture", "Live switching", "Highlight films"],
    image: "/samples/live-concert.jpg",
  },
];

// The old Bio page links these works to awards; the awarding bodies and years are not yet verified.
export const recognition = {
  heading: "Award-recognised work",
  body: "The founders' music videos have been recognised with industry awards, including work on:",
  works: ["Maine Payal Hai Chhankai", "Kanta Laga", "Yaad Piya Ki Aane Lagi", "Gabbar Mix"],
};

// Best Director awards as listed on the old Bio page.
export const awards: { award: string; body: string; year: number; work: string }[] = cms.awards ?? [
  { award: "Best Director", body: "Channel V Awards", year: 1998, work: "Gabbar Mix" },
  { award: "Best Director", body: "Zee Cinema Awards", year: 1999, work: "Maine Payal Hai Chhankai" },
  { award: "Best Director", body: "Screen Videocon Awards", year: 1999, work: "Yaad Piya Ki Aane Lagi" },
  { award: "Best Director", body: "MTV Video Music Awards", year: 2000, work: "Maine Payal Hai Chhankai" },
  { award: "Best Director", body: "Zee Cinema Awards", year: 2000, work: "Maine Payal Hai Chhankai" },
  { award: "Best Director", body: "MTV Video Music Awards", year: 2002, work: "Kaanta Laga" },
];

// Client logos shown under "Our Clients" on the old home page. Confirm permission to display before launch.
export const clients: { name: string; logo: string }[] = [
  { name: "T-Series", logo: "/clients/t-series.webp" },
  { name: "Sony Music", logo: "/clients/sony-music.webp" },
  { name: "Universal Music Group", logo: "/clients/universal-music-group.webp" },
  { name: "Tips", logo: "/clients/tips.webp" },
  { name: "Salman Khan Films", logo: "/clients/salman-khan-films.webp" },
  { name: "Zee Cinema", logo: "/clients/zee-cinema.webp" },
];

// Milestones built from dates stated on the old site (Bio, Feature Films, Live Events and Our Journey pages).
export const timeline: { year: number; text: string }[] = cms.timeline ?? [
  { year: 1990, text: "Radhika Rao and Vinay Sapru begin making music videos." },
  { year: 1998, text: "Channel V Award for Best Director, for Gabbar Mix." },
  { year: 2000, text: "MTV Video Music Award for Best Director, for Maine Payal Hai Chhankai." },
  { year: 2002, text: "MTV Video Music Award for Best Director, for Kaanta Laga." },
  { year: 2005, text: "Lucky: No Time for Love, the studio's first feature film, starring Salman Khan." },
  { year: 2010, text: "'Mast Mast Do Nain' for Dabangg starts the Salman Khan 'Naina' songs with Sajid–Wajid." },
  { year: 2015, text: "I Love NY releases." },
  { year: 2016, text: "Sanam Teri Kasam releases." },
  { year: 2017, text: "Ziryab Musiqa Festival." },
  { year: 2019, text: "Vaaste becomes India's No.1 song, later passing 1.8 billion views." },
  { year: 2020, text: "The recreated Yaad Piya Ki Aane Lagi passes 300 million views." },
  { year: 2021, text: "Dil Hai Deewana with Arjun Kapoor and Rakul Preet Singh releases." },
  { year: 2023, text: "Yaariyan 2 releases in cinemas." },
];
