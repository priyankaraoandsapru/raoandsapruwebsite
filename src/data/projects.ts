// CMS-ready portfolio data. Each entry mirrors a future CMS record.
// Every project, credit and video link below comes from the old raoandsapru.com (Projects, Feature Films,
// Feature Film Songs, Live Events, Promo Videos and Our Journey pages); images in /public/work are the old site's own.
// `verified: false` = taken from the old site but not yet signed off by the company.
// `sample: true`  = placeholder project, replace or delete before launch (none currently).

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
export const genres = [
  { id: "love", slug: "love-songs", label: "Love Songs" },
  { id: "dance", slug: "dance-songs", label: "Dance Songs" },
  { id: "devotional", slug: "devotional-songs", label: "Devotional Songs" },
  { id: "punjabi-shabad", slug: "punjabi-shabad-gurbani", label: "Punjabi Shabad / Gurbani" },
] as const;
export type GenreId = (typeof genres)[number]["id"];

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
  verified: boolean;
  sample?: boolean;
};

const img = (slug: string, alt: string, width: number, height: number): Img => ({ src: `/work/${slug}.webp`, alt, width, height });
const yt = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const directors: Credit = { role: "Directors", name: "Radhika Rao & Vinay Sapru" };
const tseries: Credit = { role: "Label", name: "T-Series (Bhushan Kumar)" };
const songs = (film: string) =>
  `Song sequences from ${film}, directed by Radhika Rao & Vinay Sapru.`;

// Built-in list: used until the admin has projects (see getData).
export const builtinProjects: Project[] = [
  // ---- Feature films (Feature Films page: "Our Feature Films") ----
  {
    slug: "yaariyan-2",
    title: "Yaariyan 2",
    category: "feature-films",
    year: 2023,
    logline: "The youthful vibrance of Yaariyan 2.",
    synopsis:
      "A feature film directed by Radhika Rao & Vinay Sapru, produced by Bhushan Kumar, Krishan Kumar and Divya Khosla Kumar with T-Series Films. Released in cinemas on 20 October 2023.",
    role: "Direction",
    credits: [
      directors,
      { role: "Cast", name: "Divya Khosla Kumar, Yash Dasgupta, Meezaan Jafri, Pearl V Puri, Anaswara Rajan, Warina Hussain, Priya Prakash Varrier" },
      { role: "Producers", name: "Bhushan Kumar, Krishan Kumar, Divya Khosla Kumar" },
    ],
    // Official trailer on T-Series' channel
    trailer: "XRgVik3IsPU",
    image: img("yaariyan-2", "Yaariyan 2 poster", 1000, 1000),
    gallery: [],
    featured: true,
    verified: false,
  },
  {
    slug: "sanam-teri-kasam",
    title: "Sanam Teri Kasam",
    category: "feature-films",
    year: 2016,
    logline: "The emotional depth of Sanam Teri Kasam: a love story sealed with a promise.",
    synopsis:
      "Written and directed by Radhika Rao & Vinay Sapru, Sanam Teri Kasam stars Harshvardhan Rane and Mawra Hocane, with music by Himesh Reshammiya and songs sung by Arijit Singh, Palak Muchhal, Neeti Mohan and Darshan Raval. Produced by Deepak Mukut.",
    role: "Writing & direction",
    credits: [
      directors,
      { role: "Cast", name: "Harshvardhan Rane, Mawra Hocane, Shraddha Das, Sudesh Berry" },
      { role: "Music", name: "Himesh Reshammiya" },
      { role: "Producer", name: "Deepak Mukut" },
    ],
    // Re-release trailer (2025) on producer Deepak Mukut's Soham Rockstar Entertainment channel
    trailer: "XXQaKHlyC1o",
    image: img("sanam-teri-kasam", "Sanam Teri Kasam poster", 1000, 1000),
    gallery: [],
    featured: true,
    verified: false,
  },
  {
    slug: "i-love-ny",
    title: "I Love NY",
    category: "feature-films",
    year: 2015,
    logline: "The charming love story of I Love NY.",
    synopsis: "A romantic feature film directed by Radhika Rao & Vinay Sapru.",
    role: "Direction",
    credits: [directors, { role: "Cast", name: "Sunny Deol, Kangana Ranaut" }],
    // Official trailer on T-Series' channel
    trailer: "GYFT2aiDkjI",
    image: img("i-love-ny", "I Love NY poster", 1000, 1000),
    gallery: [],
    featured: true,
    verified: false,
  },
  {
    slug: "lucky-no-time-for-love",
    title: "Lucky: No Time for Love",
    category: "feature-films",
    year: 2005,
    logline: "The heartfelt romance of Lucky: No Time for Love, the directors' first feature.",
    synopsis:
      "Rao & Sapru's first feature film, starring Salman Khan and Sneha Ullal. Its soundtrack includes 'Sun Zara', 'Shayad Yahi Toh Pyar Hai' (the duo's third collaboration with Lata Mangeshkar) and 'Lucky Lips'. The first shot of the film was the opening of 'Shayad Yahi Toh Pyar Hai', with Salman Khan and Sneha Ullal rolling down a snow-capped mountain.",
    role: "Direction",
    credits: [directors, { role: "Cast", name: "Salman Khan, Sneha Ullal, Mithun Chakraborty" }],
    // Official trailer on T-Series' channel
    trailer: "l5jtZG8b6EU",
    image: img("lucky-no-time-for-love", "Lucky: No Time for Love poster", 1000, 1000),
    gallery: [],
    featured: true,
    verified: false,
  },

  // ---- Feature-film songs (Feature Film Songs page) ----
  {
    slug: "dabangg-songs",
    title: "Dabangg: Tere Mast Mast Do Nain",
    category: "music-videos",
    year: 2010,
    logline: "The song that started the 'Naina' brand with Salman Khan and Sajid–Wajid.",
    synopsis:
      "Rao & Sapru's iconic collaboration with Sajid–Wajid started in 2010 with 'Mast Mast Do Nain' for Dabangg, reshaped into a cult classic within a week under Salman Khan's vision. The partnership created the 'Naina' brand: six blockbuster songs across the Dabangg franchise.",
    role: "Song direction",
    credits: [directors, { role: "Music", name: "Sajid–Wajid" }],
    videos: [
      { title: "Tere Mast Mast Do Nain", url: yt("oyLVu753XJw") },
      { title: "Chori Kiya Re Jiya", url: yt("FeNA4VaaZCg") },
    ],
    image: img("dabangg-songs", "Dabangg poster", 576, 834),
    gallery: [],
    featured: true,
    verified: false,
  },
  {
    slug: "dabangg-2-songs",
    title: "Dabangg 2: Dagabaaz Re",
    category: "music-videos",
    logline: "Dagabaaz Re and Saason Ne.",
    synopsis: songs("Dabangg 2") + " Part of the Salman Khan 'Naina' collection, music by Sajid–Wajid.",
    role: "Song direction",
    credits: [directors, { role: "Music", name: "Sajid–Wajid" }],
    videos: [
      { title: "Dagabaaz Re", url: yt("0KozfDYK1EU") },
      { title: "Saason Ne", url: yt("TBQqW7FuBu0") },
    ],
    image: img("dabangg-2-songs", "Dabangg 2 poster", 666, 1000),
    gallery: [],
    verified: false,
  },
  {
    slug: "dabangg-3-songs",
    title: "Dabangg 3: Naina Lade Ke",
    category: "music-videos",
    logline: "Naina Lade Ke and Farebi Naina.",
    synopsis: songs("Dabangg 3") + " Part of the Salman Khan 'Naina' collection, music by Sajid–Wajid.",
    role: "Song direction",
    credits: [directors, { role: "Music", name: "Sajid–Wajid" }],
    videos: [
      { title: "Naina Lade Ke", url: yt("33kMv2VsD2c") },
      { title: "Farebi Naina", url: yt("8_o-r7R8e4s") },
    ],
    image: img("dabangg-3-songs", "Dabangg 3 poster", 278, 417),
    gallery: [],
    verified: false,
  },
  {
    slug: "prem-ratan-dhan-payo-songs",
    title: "Prem Ratan Dhan Payo: Prem Leela",
    category: "music-videos",
    logline: "The grandeur of Prem Ratan Dhan Payo.",
    synopsis: songs("Prem Ratan Dhan Payo"),
    role: "Song direction",
    credits: [directors],
    videos: [{ title: "Prem Leela", url: yt("QDHsMmOvrN0") }],
    image: img("prem-ratan-dhan-payo-songs", "Prem Ratan Dhan Payo poster", 187, 270),
    gallery: [],
    verified: false,
  },
  {
    slug: "jai-ho-songs",
    title: "Jai Ho: Tere Naina",
    category: "music-videos",
    logline: "The energy of Jai Ho, in three songs.",
    synopsis: songs("Jai Ho"),
    role: "Song direction",
    credits: [directors],
    videos: [
      { title: "Tere Naina", url: yt("ETHGem6PLkY") },
      { title: "Love You Till The End", url: yt("Us_4qtQ6EqE") },
      { title: "Naacho Re", url: yt("ARGdgfEUFSI") },
    ],
    image: img("jai-ho-songs", "Jai Ho poster", 690, 999),
    gallery: [],
    verified: false,
  },
  {
    slug: "ramaiya-vastavaiya-songs",
    title: "Ramaiya Vastavaiya: Rang Jo Lagyo",
    category: "music-videos",
    genre: "love",
    logline: "The romance of Ramaiya Vastavaiya.",
    synopsis: songs("Ramaiya Vastavaiya"),
    role: "Song direction",
    credits: [directors],
    videos: [{ title: "Rang Jo Lagyo", url: yt("2vmMcIRNGLI") }],
    image: img("ramaiya-vastavaiya-songs", "Ramaiya Vastavaiya poster", 690, 1000),
    gallery: [],
    verified: false,
  },
  {
    slug: "junglee-songs",
    title: "Junglee: Garje Gaj Raaj Humare",
    category: "music-videos",
    logline: "The adventurous vibes of Junglee.",
    synopsis: songs("Junglee"),
    role: "Song direction",
    credits: [directors],
    videos: [{ title: "Garje Gaj Raaj Humare", url: yt("PX1Qqz7VsHs") }],
    image: img("junglee-songs", "Junglee poster", 700, 1000),
    gallery: [],
    verified: false,
  },

  // ---- Music videos (Our Journey page and the award list on the old Bio page) ----
  {
    slug: "lut-gaye",
    title: "Lut Gaye",
    category: "music-videos",
    genre: "love",
    logline: "The first Indian single to reach 500 million YouTube views in 60 days.",
    synopsis:
      "A story of love beyond death, conceptualised, directed and produced by Radhika Rao & Vinay Sapru. Starring Emraan Hashmi and Yukti Thareja, sung by Jubin Nautiyal, composed by Tanishk Bagchi and written by Manoj Muntashir. It became the first single to reach 500 million views on T-Series' YouTube channel within 60 days of release, and passed 700 million in just over 90 days.",
    role: "Concept, direction & production",
    credits: [
      directors,
      { role: "Cast", name: "Emraan Hashmi, Yukti Thareja" },
      { role: "Singer", name: "Jubin Nautiyal" },
      { role: "Music", name: "Tanishk Bagchi" },
      { role: "Lyrics", name: "Manoj Muntashir" },
      tseries,
    ],
    officialUrl: "https://bit.ly/LutGaye-Song",
    image: img("lut-gaye", "Lut Gaye: 500 million views milestone artwork", 854, 482),
    gallery: [],
    featured: true,
    verified: false,
  },
  {
    slug: "vaaste",
    title: "Vaaste",
    category: "music-videos",
    year: 2019,
    logline: "India's No.1 song: 1.8 billion views and 15 million likes.",
    synopsis:
      "Made with a newcomer cast led by Dhvani Bhanushali and a small, faith-driven team, Vaaste was shot over four days at Xavier's College, Mumbai, with Radhika styling from her own wardrobe. It became India's No.1 song, marking 15 years of the directors' work with Bhushan Kumar and T-Series, and set records in non-film music with 1.8 billion views.",
    role: "Direction",
    credits: [
      directors,
      { role: "Singers", name: "Dhvani Bhanushali, Nikhil D'Souza" },
      { role: "Music", name: "Tanishk Bagchi" },
      { role: "Lyrics", name: "Arafat Mehmood" },
      tseries,
    ],
    image: img("vaaste", "Vaaste: 750 million views milestone artwork", 545, 255),
    gallery: [],
    featured: true,
    verified: false,
  },
  {
    slug: "nayan",
    title: "Nayan",
    category: "music-videos",
    genre: "love",
    logline: "45 million views in a week; trended at No.7 on YouTube.",
    synopsis:
      "A college love story set at the directors' Silver Leaf Valley School, starring their 'most favourite student' Dhvani Bhanushali. Sung by Dhvani Bhanushali and Jubin Nautiyal, music by Lijo George & DJ Chetas, lyrics by Manoj Muntashir. It trended at No.7 on YouTube and passed 55 million views.",
    role: "Direction",
    credits: [
      directors,
      { role: "Singers", name: "Dhvani Bhanushali, Jubin Nautiyal" },
      { role: "Music", name: "Lijo George & DJ Chetas" },
      { role: "Lyrics", name: "Manoj Muntashir" },
      tseries,
    ],
    image: img("nayan", "Nayan: trending on YouTube artwork", 915, 513),
    gallery: [],
    verified: false,
  },
  {
    slug: "teri-aankhon-mein",
    title: "Teri Aankhon Mein",
    category: "music-videos",
    genre: "love",
    logline: "A love story on a magical rainy night: 170 million views.",
    synopsis:
      "Starring Divya Khosla Kumar, Pearl V Puri and Rohit Suchanti, sung by Darshan Raval and Neha Kakkar, with music by Manan Bhardwaj and lyrics by Kumaar. The team reunited after the success of Yaad Piya Ki Aane Lagi; the video passed 170 million views on YouTube.",
    role: "Direction",
    credits: [
      directors,
      { role: "Cast", name: "Divya Khosla Kumar, Pearl V Puri, Rohit Suchanti" },
      { role: "Singers", name: "Darshan Raval, Neha Kakkar" },
      { role: "Music", name: "Manan Bhardwaj" },
      { role: "Lyrics", name: "Kumaar" },
      tseries,
    ],
    image: img("teri-aankhon-mein", "Teri Aankhon Mein: 160 million views artwork", 913, 464),
    gallery: [],
    verified: false,
  },
  {
    slug: "dil-hai-deewana",
    title: "Dil Hai Deewana",
    category: "music-videos",
    genre: "dance",
    year: 2021,
    logline: "A party song with Arjun Kapoor and Rakul Preet Singh.",
    synopsis:
      "Written and directed by Radhika Rao & Vinay Sapru, featuring Arjun Kapoor and Rakul Preet Singh. Sung by Darshan Raval and Zara Khan, music by Tanishk Bagchi, lyrics by Shabbir Ahmed. Released 17 April 2021.",
    role: "Writing & direction",
    credits: [
      directors,
      { role: "Cast", name: "Arjun Kapoor, Rakul Preet Singh" },
      { role: "Singers", name: "Darshan Raval, Zara Khan" },
      { role: "Music", name: "Tanishk Bagchi" },
      { role: "Lyrics", name: "Shabbir Ahmed" },
      tseries,
    ],
    image: img("dil-hai-deewana", "Dil Hai Deewana teaser artwork", 411, 201),
    gallery: [],
    verified: false,
  },
  {
    slug: "yaad-piya-ki-aane-lagi-2020",
    title: "Yaad Piya Ki Aane Lagi (2020)",
    category: "music-videos",
    genre: "dance",
    year: 2020,
    logline: "The directors' own classic, recreated: 300 million+ views.",
    synopsis:
      "Rao & Sapru directed 'Yaad Piya Ki Aane Lagi' a second time. The recreated version features Divya Khosla Kumar and Faisu, sung by Neha Kakkar, recreated by Tanishk Bagchi and penned by Jaani. It crossed 300 million views on YouTube, and drew 4 million+ videos and 440 million+ views on TikTok India. Saroj Khan's hook step from the original is still part of it.",
    role: "Direction",
    credits: [
      directors,
      { role: "Cast", name: "Divya Khosla Kumar, Faisu" },
      { role: "Singer", name: "Neha Kakkar" },
      { role: "Music", name: "Tanishk Bagchi" },
      { role: "Lyrics", name: "Jaani" },
      tseries,
    ],
    image: img("yaad-piya-ki-aane-lagi-2020", "Yaad Piya Ki Aane Lagi: 250 million views artwork", 731, 574),
    gallery: [],
    verified: false,
  },
  {
    slug: "yaad-piya-ki-aane-lagi",
    title: "Yaad Piya Ki Aane Lagi",
    category: "music-videos",
    genre: "dance",
    logline: "The original dandiya anthem, choreographed by Saroj Khan.",
    synopsis:
      "First recorded by Lalit Sen and loved by Radhika & Vinay for its innocence and dance melody. The video launched Falguni Pathak as a teen-centric singer, introduced Ria Sen, and was choreographed by Saroj Khan, whose hook step still rocks the nation. Its climax featured 3,000 dancers. Winner of the Screen Videocon Award for Best Director.",
    role: "Direction",
    credits: [
      directors,
      { role: "Singer", name: "Falguni Pathak" },
      { role: "Cast", name: "Riya Sen" },
      { role: "Choreography", name: "Saroj Khan" },
    ],
    image: img("yaad-piya-ki-aane-lagi", "Falguni Pathak performing Yaad Piya Ki Aane Lagi", 817, 458),
    gallery: [],
    verified: false,
  },
  {
    slug: "kanta-laga",
    title: "Kaanta Laga",
    category: "music-videos",
    logline: "MTV Video Music Award for Best Director, 2002.",
    synopsis:
      "A video whose fan following never faded: years after release it was still trending on TikTok and other social platforms. Winner of the MTV Video Music Award for Best Director in 2002.",
    role: "Direction & production",
    credits: [directors],
    image: img("kanta-laga", "World of Kaanta Laga fans artwork", 399, 315),
    gallery: [],
    verified: false,
  },
  {
    slug: "kinna-sohna",
    title: "Kinna Sohna",
    category: "music-videos",
    logline: "Where it began: Nusrat Fateh Ali Khan, and Arjun Rampal's first song.",
    synopsis:
      "Radhika Rao and Vinay Sapru's journey began with Nusrat Fateh Ali Khan's legendary 'Kinna Sohna', a blockbuster that also launched Arjun Rampal's career. They discovered Arjun at Ashok Mehta's home and cast him for his first-ever song.",
    role: "Direction",
    credits: [directors, { role: "Singer", name: "Nusrat Fateh Ali Khan" }, { role: "Cast", name: "Arjun Rampal" }],
    image: img("kinna-sohna", "Kinna Sohna cover artwork", 655, 653),
    gallery: [],
    verified: false,
  },
  {
    slug: "jab-samne-tum-aa-jate-ho",
    title: "Jab Samne Tum Aa Jate Ho",
    category: "music-videos",
    logline: "The only duet ever recorded by Jagjit Singh and Asha Bhosle for a director.",
    synopsis:
      "Radhika & Vinay are the only directors to have recorded a duet with Jagjit Singh and Asha Bhosle, set as an innocent tale of love between two sisters.",
    role: "Direction",
    credits: [directors, { role: "Singers", name: "Jagjit Singh, Asha Bhosle" }],
    image: img("jab-samne-tum-aa-jate-ho", "Jab Samne Tum Aa Jate Ho title still", 480, 270),
    gallery: [],
    verified: false,
  },
  {
    slug: "maine-payal-hai-chhankai",
    title: "Maine Payal Hai Chhankai",
    category: "music-videos",
    logline: "MTV Video Music Award and Zee Cinema Award for Best Director.",
    synopsis:
      "Winner of the MTV Video Music Award for Best Director (2000) and the Zee Cinema Award for Best Director.",
    role: "Direction",
    credits: [directors],
    gallery: [],
    verified: false,
  },
  {
    slug: "gabbar-mix",
    title: "Gabbar Mix",
    category: "music-videos",
    genre: "dance",
    logline: "Channel V Award for Best Director, 1998.",
    synopsis: "Winner of the Channel V Award for Best Director (1998).",
    role: "Direction",
    credits: [directors],
    gallery: [],
    verified: false,
  },

  // ---- Live events (Live Events page) ----
  {
    slug: "ziryab-musiqa-festival",
    title: "Ziryab Musiqa Festival",
    category: "live-events",
    year: 2017,
    logline: "Soulful melodies celebrating timeless classical traditions.",
    synopsis:
      "A live music festival celebrating timeless classical traditions: a production of artistry, passion and creativity on a grand stage.",
    credits: [directors],
    officialUrl: yt("Wq59-Am3D4Q"),
    image: img("ziryab-musiqa-festival", "Ziryab Musiqa Festival 2017 line-up banner", 640, 480),
    gallery: [],
    featured: true,
    verified: false,
  },
  {
    slug: "amazon-mixtape-season-2",
    title: "Amazon Mixtape, Season 2",
    category: "live-events",
    logline: "Blending genres and artists in unforgettable harmony.",
    synopsis: "The vibrant and eclectic second season of Amazon Mixtape, blending genres and artists.",
    credits: [directors],
    officialUrl: "https://www.youtube.com/watch?v=D8KOVyUuxl8&list=PL9bw4S5ePsEHFcCo_hnQnsOhEO6M2wmOg",
    gallery: [],
    verified: false,
  },

  // ---- Promo videos (Promo Videos page) ----
  {
    slug: "all-saints-debut-album-promo",
    title: "All Saints: Debut Album Promo",
    category: "promo",
    logline: "The promo for All Saints' debut album.",
    synopsis:
      "This promo for All Saints' debut album captures the essence of their groundbreaking music. With stunning visuals and a creative narrative, it complements the group's iconic sound and set the tone for their chart-topping success.",
    role: "Direction",
    credits: [directors],
    officialUrl: "https://www.youtube.com/watch?v=0980VkiWtpc&list=PLF0AhMBAen_vGJKcdwMxtXIf_bLXGZzav",
    image: img("all-saints-debut-album-promo", "Still from the All Saints debut album promo", 800, 458),
    gallery: [],
    featured: true,
    verified: false,
  },
  {
    slug: "boyzone-india-tour-promo",
    title: "Boyzone: India Tour Album Promo",
    category: "promo",
    logline: "Boyzone's India tour, brought to the screen.",
    synopsis:
      "This promo brought the charm of Boyzone to life for their India Tour Album, showcasing the band's charisma and music against vibrant backdrops and capturing the excitement of their India journey.",
    role: "Direction",
    credits: [directors],
    image: img("boyzone-india-tour-promo", "Still from the Boyzone India tour promo", 600, 400),
    gallery: [],
    verified: false,
  },
  {
    slug: "bon-jovi-destination-anywhere",
    title: "Bon Jovi & Demi Moore: Destination Anywhere",
    category: "promo",
    logline: "A journey of love and loss, with Bon Jovi and Demi Moore.",
    synopsis:
      "A promo for Destination Anywhere featuring Bon Jovi and Demi Moore, blending cinematic storytelling with the raw intensity of Bon Jovi's music to tell a journey of love and loss.",
    role: "Direction",
    credits: [directors],
    officialUrl: yt("7Ajmx8EjD94"),
    image: img("bon-jovi-destination-anywhere", "Still from Bon Jovi's Destination Anywhere promo", 600, 400),
    gallery: [],
    verified: false,
  },
];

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

export const genreProjects = (projects: Project[], g: GenreId) => projects.filter((p) => p.genre === g);
