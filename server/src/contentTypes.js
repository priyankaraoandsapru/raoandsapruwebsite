// Every kind of content the admin panel can edit. The admin builds its forms from this list and the API
// validates every save against it, so the stored shapes always match what the website reads.
// A field with `group` starts a new part of the form (the fields after it belong to it too). `page`: where it shows.

const categories = [
  { value: "feature-films", label: "Feature film" },
  { value: "commercials", label: "TV commercial / ad film" },
  { value: "corporate", label: "Corporate film" },
  { value: "music-videos", label: "Music video / film song" },
  { value: "live-events", label: "Live event" },
  { value: "promo", label: "Promo video" },
];
const filmCats = ["feature-films", "commercials", "corporate"];
const musicCats = ["music-videos", "live-events", "promo"];

const video = { key: "videos", label: "Videos (songs / clips)", type: "list", fields: [
  { key: "title", label: "Title", type: "text", required: true },
  { key: "url", label: "YouTube URL", type: "url", required: true },
] };

// the subtitle, title (and text) fields of one page section: pageSubtitle, pageTitle, pageText
const heading = (key, label, text = false) => {
  const k = (part) => (key ? key + part : part.toLowerCase());
  return [
    { key: k("Subtitle"), group: label, label: `${label}: small line above the title`, type: "text" },
    { key: k("Title"), label: `${label}: title`, type: "text" },
    ...(text ? [{ key: k("Text"), label: `${label}: text`, type: "textarea", max: 600 }] : []),
  ];
};
const zoomWords = (key, label) => ({ key, group: `${label}: zoom words`, label: "Big zoom words", type: "text", help: "One line per word. The letter in [brackets] is the one the page flies through, e.g. B[i]g Screen Stories" });
const peopleList = (key, label) => ({ key, label, type: "list", help: "Photo, songs and link of each person. Use ↑ ↓ for the order.", fields: [
  { key: "name", label: "Name", type: "text", required: true },
  { key: "line", label: "Songs / films", type: "text" },
  { key: "photo", label: "Photo", type: "image" },
  { key: "link", label: "Opens this page, e.g. /work/lut-gaye (used when they have no Actors or Singers page)", type: "text" },
  { key: "source", label: "Photo credit link (if its licence needs one)", type: "url" },
] });

export const contentTypes = {
  projects: {
    label: "Films & Music",
    help: "Every film, song, promo and live event. Each one gets its own page on the website.",
    page: "/work/:slug",
    titleField: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "category", label: "Category", type: "select", options: categories, required: true },
      { key: "genre", label: "Song type (music only)", type: "select", options: [
        { value: "love", label: "Love song" },
        { value: "dance", label: "Dance song" },
        { value: "devotional", label: "Devotional song" },
        { value: "punjabi-shabad", label: "Punjabi shabad / gurbani" },
      ], help: "Puts the song on the matching RSF Music page." },
      { key: "year", label: "Year", type: "number" },
      { key: "image", label: "Poster / key art", type: "image" },
      { key: "logline", label: "One-line summary (cards)", type: "text", required: true },
      { key: "synopsis", group: "About & credits", label: "About (detail page)", type: "textarea" },
      { key: "role", label: "Our role", type: "text", help: "e.g. Writing & direction" },
      { key: "credits", label: "Credits (use role “Cast” for actors, comma-separated)", type: "list", fields: [
        { key: "role", label: "Role", type: "text", required: true },
        { key: "name", label: "Name(s)", type: "text", required: true },
      ] },
      { key: "trailer", group: "Videos", label: "Trailer (YouTube URL)", type: "youtube" },
      { key: "officialUrl", label: "Official video link", type: "url" },
      video,
      { key: "gallery", group: "Photos", label: "Shots (gallery images)", type: "images" },
      { key: "featured", group: "Home page", label: "Show on home page", type: "boolean" },
      { key: "homePromo", label: "Show in the home page “Songs” strip", type: "boolean", help: "When none is ticked, the strip shows the Promos category." },
      { key: "homeCaption", label: "Songs strip: line above the title", type: "text", max: 120, help: "Empty: “Written & Directed by Radhika Rao & Vinay Sapru”. The year after it comes from Year (empty Year hides it)." },
      { key: "slug", group: "More options", label: "Page address (made from the title when empty)", type: "slug", required: true, unique: true, help: "lower-case-with-dashes, e.g. sanam-teri-kasam" },
      { key: "about", label: "Background (detail page, under the About text)", type: "textarea", help: "e.g. the film's Wikipedia introduction. Leave an empty line between paragraphs." },
      { key: "aboutTitle", label: "Background: name of the film it describes", type: "text" },
      { key: "aboutUrl", label: "Background: source link (credited on the page)", type: "url" },
    ],
  },
  talent: {
    label: "Singers (RSF Music)",
    titleField: "name",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "group", label: "Group", type: "select", required: true, options: [
        { value: "male", label: "Male singer" },
        { value: "female", label: "Female singer" },
      ] },
      { key: "image", label: "Portrait", type: "image", required: true },
      { key: "bio", label: "Description", type: "textarea" },
      { key: "since", group: "More details", label: "Experience (singing)", type: "number", experience: true, help: "The year they started (e.g. 2015) or the number of years (e.g. 5)." },
      { key: "instagram", label: "Instagram URL", type: "url" },
      { key: "rsfProjects", label: "Projects with Rao & Sapru (number)", type: "number", help: "Shown as “With Rao & Sapru”. Leave empty to count the videos below." },
      { ...video, label: "YouTube videos shot with Rao & Sapru" },
    ],
  },
  actors: {
    label: "Actors & Actresses",
    help: "Profiles for the Films talent pages. Projects link to an actor when the name matches a “Cast” credit.",
    titleField: "name",
    fields: [
      { key: "name", label: "Name (as in Cast credits)", type: "text", required: true },
      { key: "gender", label: "Actor / actress", type: "select", options: [
        { value: "male", label: "Actor" },
        { value: "female", label: "Actress" },
      ] },
      { key: "photo", label: "Photo", type: "image" },
      { key: "bio", label: "Description", type: "textarea" },
      { key: "photoSource", group: "More details", label: "Photo credit link (if required by its licence)", type: "url" },
      { key: "since", label: "Experience (acting)", type: "number", experience: true, help: "The year they started (e.g. 2015) or the number of years (e.g. 5)." },
      { key: "instagram", label: "Instagram URL", type: "url" },
      { key: "wikipedia", label: "Wikipedia URL", type: "url" },
      { key: "rsfProjects", label: "Projects with Rao & Sapru (number)", type: "number", help: "Shown as “With Rao & Sapru” and on their card. Leave empty to count the projects that credit them as Cast." },
      { ...video, label: "YouTube videos shot with Rao & Sapru", help: "Shown on their page, before the videos of the projects they are in." },
    ],
  },
  team: {
    label: "Meet the Team",
    page: "/about",
    titleField: "name",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "role", label: "Role", type: "text", required: true },
      { key: "portrait", label: "Portrait", type: "image", required: true },
      { key: "summary", label: "Short description (home page)", type: "textarea", required: true },
      { key: "bio", label: "Full bio (About page)", type: "textarea" },
      { key: "imdb", group: "Links", label: "IMDb URL", type: "url" },
      { key: "instagram", label: "Instagram URL", type: "url" },
      { key: "linkedin", label: "LinkedIn URL", type: "url" },
    ],
  },
  socials: {
    label: "Social Links",
    help: "Shown in the footer and the floating social buttons. Known networks get their official icon and colour.",
    titleField: "label",
    fields: [
      { key: "label", label: "Network", type: "select", required: true, options: ["Instagram", "Facebook", "YouTube", "IMDb", "LinkedIn", "X", "Other"].map((v) => ({ value: v, label: v })) },
      { key: "name", label: "Name (for “Other”)", type: "text" },
      { key: "href", label: "Link", type: "url", required: true },
      { key: "icon", label: "Icon (for “Other”)", type: "image" },
      { key: "color", label: "Button colour (for “Other”, e.g. #25D366)", type: "text", max: 20 },
    ],
  },
  awards: {
    label: "Awards",
    page: "/about",
    titleField: "award",
    fields: [
      { key: "award", label: "Award", type: "text", required: true, help: "e.g. Best Director" },
      { key: "body", label: "Given by", type: "text", required: true, help: "e.g. MTV Video Music Awards" },
      { key: "year", label: "Year", type: "number", required: true },
      { key: "work", label: "For (work)", type: "text", required: true },
    ],
  },
  timeline: {
    label: "Milestones",
    page: "/about",
    titleField: "text",
    fields: [
      { key: "year", label: "Year", type: "number", required: true },
      { key: "text", label: "Milestone", type: "textarea", required: true, max: 400 },
    ],
  },
  newRelease: {
    label: "New Release & Greatest Hits (home videos)",
    singleton: true,
    page: "/",
    titleField: "title",
    fields: [
      { key: "youtubeId", group: "New release", label: "New release: YouTube video URL (the big player)", type: "youtube", required: true },
      { key: "title", label: "New release: title", type: "text", required: true },
      { key: "previous", group: "Our Greatest Hits", label: "Our Greatest Hits (the first one is shown in the hits player)", type: "list", fields: [
        { key: "title", label: "Title", type: "text", required: true },
        { key: "youtubeId", label: "YouTube URL", type: "youtube", required: true },
      ] },
      { key: "more", label: "More greatest hits (listed after the ones above)", type: "list", fields: [
        { key: "title", label: "Title", type: "text", required: true },
        { key: "youtubeId", label: "YouTube URL", type: "youtube", required: true },
      ] },
    ],
  },
  divisions: {
    label: "Divisions",
    help: "The pages under Divisions in the website's header menu, in this order. The built-in divisions also keep their extra sections (offices, facility tabs, highlights…) from the website's code, matched by URL slug.",
    page: "/divisions/:slug",
    titleField: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "Page address (made from the title when empty)", type: "slug", required: true, unique: true, help: "lower-case-with-dashes: e.g. film-production" },
      { key: "image", label: "Header photo", type: "image", required: true },
      { key: "intro", label: "Short intro (division cards and search results)", type: "textarea", required: true, max: 300 },
      { key: "overview", label: "Overview", type: "textarea", help: "Leave an empty line between paragraphs." },
      { key: "contacts", label: "Point of contact", type: "textarea", max: 1000, help: "One person per line, e.g. Ms. A. Sharma (Head – Marketing)" },
      { key: "services", label: "What we do", type: "textarea", max: 1000, help: "One item per line." },
      { key: "heroLogo", group: "Logo, contact & button", label: "Logo badge on the header photo: text under the logo (empty = no badge)", type: "text" },
      { key: "badge", label: "Label under the logo in the overview (empty = the title)", type: "text" },
      { key: "writeIn", label: "“Write in to …” line before the enquiry email (optional)", type: "text" },
      { key: "contactEmail", label: "Show the enquiry email under Point of contact", type: "boolean" },
      { key: "hideContactButton", label: "Hide the Contact Us button in the overview", type: "boolean" },
      { key: "socials", label: "Show “Connect with us” social links", type: "boolean" },
      { key: "linkLabel", label: "Button text", type: "text" },
      { key: "linkUrl", label: "Button link (replaces Contact Us)", type: "text", max: 500, help: "A page on this site such as /films, or a full https:// link." },
      { key: "linkNote", label: "Line above the button (optional)", type: "text" },
      { key: "galleryTitle", group: "Gallery", label: "Gallery title", type: "text" },
      { key: "gallery", label: "Gallery photos", type: "images" },
      // header
      { key: "heroFilms", group: "Header", label: "Header: posters over the photo (project URL slugs, one per line)", type: "textarea", max: 2000 },
      { key: "heroGrid", label: "Header: picture wall behind the title", type: "select", options: [
        { value: "catalogue", label: "Project posters" },
        { value: "talent", label: "Singer portraits" },
      ] },
      { key: "heroKicker", label: "Header: big headline, small line above (instead of the title bar)", type: "text" },
      { key: "heroHeading", label: "Header: big headline", type: "text" },
      { key: "subnav", label: "Show a bar of links to the page's sections under the header", type: "boolean" },
      // overview
      { key: "overviewTitle", group: "Overview options", label: "Overview heading (empty = “Overview”)", type: "text" },
      { key: "hideOverviewTitle", label: "Hide the overview heading", type: "boolean" },
      { key: "readMore", label: "Show only the first N overview paragraphs (the rest behind “Read more”)", type: "number" },
      { key: "hidePointOfContact", label: "Hide “Point of contact”", type: "boolean" },
      { key: "footnoteText", label: "Footnote line, e.g. “For more on our films,”", type: "text" },
      { key: "footnoteLink", label: "Footnote: link text, e.g. “click here”", type: "text" },
      { key: "footnoteUrl", label: "Footnote: link (a page such as /films, or https://…)", type: "text", max: 500 },
      // sections, in page order
      { key: "notices", group: "Notices & project lists", label: "Notices (title, text, optional button)", type: "list", fields: [
        { key: "title", label: "Title", type: "text", required: true },
        { key: "text", label: "Text (empty line between paragraphs)", type: "textarea", required: true },
        { key: "buttonLabel", label: "Button text", type: "text" },
        { key: "buttonUrl", label: "Button link", type: "text", max: 500 },
      ] },
      { key: "filmSets", label: "Project lists (title + project URL slugs, one per line)", type: "list", fields: [
        { key: "title", label: "Title", type: "text", required: true },
        { key: "slugs", label: "Project URL slugs, one per line", type: "textarea", required: true },
      ] },
      { key: "talent", label: "Show the “Our Artists” grid of singers", type: "boolean" },
      { key: "highlightsTitle", group: "Highlights", label: "Highlights: title", type: "text" },
      { key: "highlights", label: "Highlights (picture + text)", type: "list", fields: [
        { key: "image", label: "Picture", type: "image", required: true },
        { key: "text", label: "Text", type: "textarea", required: true },
      ] },
      { key: "officesTitle", group: "Offices", label: "Offices: title", type: "text" },
      { key: "offices", label: "Offices", type: "list", fields: [
        { key: "name", label: "Name", type: "text", required: true },
        { key: "lines", label: "Address lines, one per line", type: "textarea", required: true },
      ] },
      { key: "facilitiesTitle", group: "Tabs", label: "Tabs: title (e.g. Facilities)", type: "text" },
      { key: "facilities", label: "Tabs (name, details, picture)", type: "list", fields: [
        { key: "name", label: "Tab name", type: "text", required: true },
        { key: "detail", label: "Details, one per line", type: "textarea", required: true },
        { key: "image", label: "Picture", type: "image" },
      ] },
      { key: "photosTitle", group: "Photo strip", label: "Photo strip: title", type: "text" },
      { key: "photos", label: "Photo strip", type: "images" },
      { key: "bannerTitle", group: "Banner", label: "Banner: section title", type: "text" },
      { key: "bannerImage", label: "Banner: picture", type: "image" },
      { key: "bannerHeading", label: "Banner: heading", type: "text" },
      { key: "bannerText", label: "Banner: text", type: "textarea" },
      { key: "stepsTitle", group: "Steps", label: "Steps: title (e.g. How to Apply)", type: "text" },
      { key: "stepsIntro", label: "Steps: intro", type: "textarea" },
      { key: "steps", label: "Steps", type: "list", fields: [
        { key: "title", label: "Step", type: "text", required: true },
        { key: "text", label: "Text", type: "textarea", required: true },
      ] },
      { key: "testimonials", group: "Bottom of the page", label: "Show the Testimonials section", type: "boolean" },
      { key: "noCta", label: "Hide the “Contact us” band at the bottom", type: "boolean" },
    ],
  },
  services: {
    label: "Services",
    help: "The Services page, the Commercials page (ids commercials and corporate) and the FAQ.",
    page: "/services",
    titleField: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "id", label: "ID", type: "slug", required: true, unique: true, help: "lower-case-with-dashes, e.g. music" },
      { key: "body", label: "Short description", type: "text", required: true },
      { key: "detail", label: "Full description", type: "textarea", required: true },
      { key: "deliverables", label: "What's included, one per line", type: "textarea" },
      { key: "image", label: "Picture", type: "image", required: true },
    ],
  },
  classics: {
    label: "Classic Songs",
    help: "Our Classics on the website's Classic Songs pages (Pop Songs, Ghazals, Remixes, Bhajans). Bhajans also show on the Devotional Songs page.",
    titleField: "title",
    fields: [
      { key: "title", label: "Song title", type: "text", required: true },
      { key: "kind", label: "Type", type: "select", required: true, options: [
        { value: "pop", label: "Pop song" },
        { value: "ghazal", label: "Ghazal" },
        { value: "remix", label: "Remix" },
        { value: "bhajan", label: "Bhajan" },
      ] },
      { key: "artists", label: "Singers / featuring", type: "text", help: "e.g. Asha Bhosle, ft. Milind Soman" },
      { key: "youtubeId", label: "YouTube video URL", type: "youtube" },
      { key: "about", label: "About the song (its page)", type: "textarea" },
    ],
  },
  journey: {
    label: "Journey Stories",
    help: "The Our Journey pages. Story numbers follow this order.",
    page: "/journey/:slug",
    titleField: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "Page address (made from the title when empty)", type: "slug", required: true, unique: true, help: "e.g. kinna-sohna" },
      { key: "showOn", label: "Show on", type: "select", required: true, options: [
        { value: "both", label: "Films and Music journeys" },
        { value: "films", label: "Films journey only" },
        { value: "music", label: "Music journey only" },
      ] },
      { key: "image", label: "Picture", type: "image", required: true },
      { key: "body", label: "Story (empty line between paragraphs)", type: "textarea", required: true, max: 20000 },
    ],
  },
  companyInfo: {
    label: "Company Info & Page Texts",
    singleton: true,
    page: "/contact",
    titleField: "aboutHeading",
    fields: [
      { key: "showContacts", group: "Contact details", label: "Contact details are approved (removes the “pending approval” note)", type: "boolean" },
      { key: "phones", label: "Phone numbers", type: "list", fields: [{ key: "number", label: "Number, e.g. +91 77770 84537", type: "text", required: true }] },
      { key: "emails", label: "Emails (the first one is the general enquiries address)", type: "list", fields: [
        { key: "label", label: "Label, e.g. General enquiries", type: "text", required: true },
        { key: "address", label: "Email", type: "text", required: true },
      ] },
      { key: "address", label: "Office address", type: "textarea", max: 500, help: "Shown under Reach us directly and as a map on the Contact page" },
      { key: "mapUrl", label: "Google Maps link (optional)", type: "url", help: "Where a click on the address goes, e.g. the office's Share link from Google Maps. Empty: Google Maps searches the address." },
      { key: "aboutHeading", group: "About page", label: "About page: heading", type: "text", required: true },
      { key: "aboutBody", label: "About page: intro", type: "textarea", required: true },
      { key: "aboutMore", label: "About page: second paragraph", type: "textarea" },
      { key: "journeyIntro", group: "Other pages", label: "Our Journey page: intro", type: "textarea" },
      { key: "talentIntro", label: "RSF Artists pages: intro", type: "textarea" },
    ],
  },
  demographics: {
    label: "Footer Demographics",
    singleton: true,
    help: "The “Our Demographics” lines at the top of the website footer. Each line: text before, a YouTube or Spotify logo, text after.",
    page: "/",
    titleField: "heading",
    fields: [
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "rows", label: "Lines", type: "list", required: true, fields: [
        { key: "before", label: "Text before the logo", type: "text", required: true },
        { key: "platform", label: "Logo", type: "select", options: [
          { value: "youtube", label: "YouTube" },
          { value: "spotify", label: "Spotify" },
        ] },
        { key: "after", label: "Text after the logo", type: "text" },
        { key: "big", label: "Show larger (headline number)", type: "boolean" },
      ] },
    ],
  },
  promoVideos: {
    label: "Promo Videos",
    help: "The home page “Promo Videos” slider, above Songs. Each one plays a YouTube video or a video you upload.",
    page: "/",
    titleField: "title",
    needsOneOf: ["youtubeId", "video"],
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "description", label: "Description", type: "textarea", max: 600, help: "One or two lines under the video" },
      { key: "youtubeId", label: "YouTube video URL", type: "youtube" },
      { key: "video", label: "Or upload a video", type: "video", help: "MP4, MOV or WebM, up to 200 MB. Used when there's no YouTube link." },
    ],
  },
  homeCards: {
    label: "Home Page Cards",
    singleton: true,
    help: "The three big cards under the new release video: Films, Music and Artists.",
    page: "/",
    titleField: "filmsName",
    fields: [
      { key: "filmsKicker", group: "Films card", label: "Films card: small label", type: "text", required: true },
      { key: "filmsName", label: "Films card: title", type: "text", required: true },
      { key: "filmsLine", label: "Films card: text", type: "textarea", required: true, max: 300 },
      { key: "filmsImage", label: "Films card: image", type: "image", required: true },
      { key: "musicKicker", group: "Music card", label: "Music card: small label", type: "text", required: true },
      { key: "musicName", label: "Music card: title", type: "text", required: true },
      { key: "musicLine", label: "Music card: text", type: "textarea", required: true, max: 300 },
      { key: "musicImage", label: "Music card: image", type: "image", required: true },
      { key: "talentsKicker", group: "Artists card", label: "Artists card: small label", type: "text" },
      { key: "talentsName", label: "Artists card: title", type: "text" },
      { key: "talentsLine", label: "Artists card: text", type: "textarea", max: 300 },
      { key: "talentsImage", label: "Artists card: image", type: "image" },
    ],
  },
  // Titles, subtitles and lists of the Home highlights, Films, Music and Artists pages. `seedOnce`: a text emptied in
  // the admin stays empty (its line is hidden); the next deploy doesn't fill it again.
  homeHighlights: {
    label: "Highlights (numbers, songs heatmap, stars)",
    singleton: true,
    seedOnce: true,
    help: "The home page section under the three cards. The big totals come from About & General → Footer Demographics. Empty the title to hide the whole section.",
    page: "/",
    titleField: "title",
    fields: [
      ...heading("", "Section", true),
      { key: "filmValue", group: "Film", label: "Film: big number", type: "text", help: "e.g. 100Cr+" },
      { key: "filmTitle", label: "Film: title", type: "text" },
      { key: "filmText", label: "Film: text", type: "textarea" },
      { key: "filmImage", label: "Film: poster", type: "image" },
      { key: "filmLink", label: "Film: page on this site", type: "text", help: "e.g. /work/sanam-teri-kasam" },
      { key: "songsTitle", group: "Songs heatmap", label: "Songs heatmap: title", type: "text" },
      { key: "songs", label: "Most viewed songs", type: "list", help: "The biggest number gets the biggest box. These views also show on the RSF Music page and on the song's own page.", fields: [
        { key: "title", label: "Song", type: "text", required: true },
        { key: "views", label: "YouTube views", type: "text", required: true, max: 30, views: true, help: "e.g. 2.18 Billion or 446 Million" },
        { key: "image", label: "Picture (shown whole, never cut)", type: "image" },
        { key: "link", label: "Page on this site", type: "text", help: "e.g. /work/lut-gaye" },
      ] },
      { key: "starsTitle", group: "Stars", label: "Stars: title", type: "text" },
      peopleList("stars", "Stars"),
      { key: "singersTitle", group: "Singers", label: "Singers: title", type: "text" },
      peopleList("singers", "Singers"),
    ],
  },
  filmsTexts: {
    label: "Films: Titles & Texts",
    singleton: true,
    seedOnce: true,
    help: "The title, subtitle and text of every section on the Films pages. Empty a field to hide that line.",
    page: "/films",
    titleField: "pageTitle",
    fields: [
      ...heading("page", "Films page", true),
      { key: "tape", label: "Films page: tilted label", type: "text" },
      { key: "filmValue", label: "Big number of the film", type: "text", help: "e.g. 100Cr+" },
      { key: "filmLabel", label: "Big number of the film: text under it", type: "text" },
      ...heading("records", "Records", true),
      { key: "records", label: "Records", type: "list", fields: [
        { key: "title", label: "Title", type: "text", required: true },
        { key: "big", label: "Big word or number", type: "text" },
        { key: "line1", label: "First line", type: "text" },
        { key: "line2", label: "Second line", type: "text" },
        { key: "image", label: "Poster", type: "image" },
      ] },
      zoomWords("zoom", "Films page"),
      ...heading("more", "Link to RSF Music"),
      ...heading("cast", "Cast page", true),
      ...heading("starCast", "Cast page, Star Cast"),
      peopleList("starCast", "Star Cast"),
      peopleList("castPhotos", "Cast photos on film and song pages (people without an Actors page)"),
      ...heading("journey", "Films journey page", true),
      ...heading("commercials", "Commercials page", true),
      { key: "reelTitle", label: "Commercials page, work: title", type: "text" },
      zoomWords("commercialsZoom", "Commercials page"),
      ...heading("brand", "Commercials page, enquiry"),
    ],
  },
  musicTexts: {
    label: "Music: Titles & Texts",
    singleton: true,
    seedOnce: true,
    help: "The title, subtitle and text of every section on the RSF Music pages. Empty a field to hide that line.",
    page: "/music",
    titleField: "pageTitle",
    fields: [
      ...heading("page", "RSF Music page", true),
      { key: "tape", label: "RSF Music page: tilted label", type: "text" },
      { key: "topSongLabel", label: "Top two songs: text after “No 1” / “No 2”", type: "text" },
      ...heading("hits", "Most viewed songs", true),
      ...heading("filmSongs", "Film songs"),
      { key: "filmSongs", label: "Film songs", type: "list", fields: [
        { key: "title", label: "Song", type: "text", required: true },
        { key: "artists", label: "Stars / singers", type: "text" },
        { key: "youtubeId", label: "YouTube video URL", type: "youtube" },
        { key: "slug", label: "URL slug of its page in All Songs", type: "text", help: "e.g. dabangg-songs" },
      ] },
      ...heading("classics", "Our Classics"),
      { key: "legends", label: "Our Classics: one dropdown per legend", type: "list", fields: [
        { key: "name", label: "Name, as in the song's singers", type: "text", required: true },
      ] },
      { key: "legendsTitle", label: "Our Classics: title of everyone else", type: "text" },
      { key: "remixTitle", label: "Our Classics: title of the remixes", type: "text" },
      { key: "bhajanTitle", label: "Our Classics: title of the bhajans", type: "text" },
      { key: "popLabel", label: "Word for pop songs", type: "text" },
      { key: "ghazalLabel", label: "Word for ghazals", type: "text" },
      { key: "remixLabel", label: "Word for remixes", type: "text" },
      { key: "bhajanLabel", label: "Word for bhajans", type: "text" },
      ...heading("ghazals", "Ghazals"),
      { key: "ghazalsList", label: "Ghazals: title of the dropdown", type: "text" },
      ...heading("amazon", "Amazon Music"),
      ...heading("event", "Live event", true),
      { key: "eventArtists", label: "Live event: artists", type: "textarea" },
      { key: "eventVideo", label: "Live event: YouTube video URL", type: "youtube" },
      ...heading("promo", "Promo videos"),
      ...heading("songs", "The songs (slider)"),
      zoomWords("zoom", "RSF Music page"),
      ...heading("more", "Link to the films"),
      ...heading("loveDance", "Love & Dance Songs page", true),
      ...heading("devotional", "Devotional Songs page", true),
      ...heading("punjabi", "Punjabi Shabad / Gurbani page", true),
      ...heading("journey", "Music journey page", true),
      { key: "kindSubtitle", group: "Classic song pages", label: "Classic song type pages: subtitle", type: "text" },
      { key: "popTitle", label: "Pop Songs page: title", type: "text" },
      { key: "ghazalTitle", label: "Ghazals page: title", type: "text" },
      { key: "remixesTitle", label: "Remixes page: title", type: "text" },
      { key: "bhajansTitle", label: "Bhajans page: title (also on Devotional Songs)", type: "text" },
      { key: "moreClassicsTitle", label: "A classic song's page: title of the other songs", type: "text" },
    ],
  },
  artistsTexts: {
    label: "Artists: Titles & Texts",
    singleton: true,
    seedOnce: true,
    help: "Star Cast, Artists Introduced and Singers Introduced: their titles and people. They show on the RSF Artists page and in its menu. An empty list hides its section.",
    page: "/artists",
    titleField: "pageTitle",
    fields: [
      ...heading("page", "RSF Artists page"),
      { key: "actorsSubtitle", label: "Small line above “Actors & Actresses”", type: "text" },
      ...heading("starCast", "Star Cast"),
      peopleList("starCast", "Star Cast"),
      ...heading("introduced", "Artists Introduced"),
      peopleList("introduced", "Artists Introduced"),
      ...heading("introducedSingers", "Singers Introduced"),
      peopleList("introducedSingers", "Singers Introduced"),
    ],
  },
  detailTexts: {
    label: "Film, Song & Story Pages: Titles",
    singleton: true,
    seedOnce: true,
    help: "Section titles and subtitles on every film's, song's and journey story's own page.",
    titleField: "aboutFilmTitle",
    fields: [
      { key: "aboutSubtitle", group: "About & credits", label: "About: subtitle", type: "text" },
      { key: "aboutFilmTitle", label: "About: title on film pages", type: "text" },
      { key: "aboutMusicTitle", label: "About: title on song pages", type: "text" },
      { key: "creditsTitle", label: "Credits: title", type: "text" },
      ...heading("trailer", "Trailer"),
      { key: "videoSubtitle", group: "Videos", label: "Video: subtitle", type: "text" },
      { key: "videoTitle", label: "Video: title (one video)", type: "text" },
      { key: "videosTitle", label: "Video: title (several)", type: "text" },
      ...heading("shots", "Shots"),
      ...heading("cast", "Starring"),
      { key: "relatedSubtitle", group: "Recommended", label: "Recommended: subtitle", type: "text" },
      { key: "relatedFilmTitle", label: "Recommended: title on film pages", type: "text" },
      { key: "relatedMusicTitle", label: "Recommended: title on song pages", type: "text" },
      zoomWords("zoom", "Film & song pages"),
      ...heading("stories", "Our Journey page (all stories)"),
      ...heading("storyWatch", "Story page, videos"),
      ...heading("storyWork", "Story page, projects"),
      zoomWords("storyZoom", "Story page"),
      ...heading("storyShots", "Story page, shots"),
      ...heading("storyMore", "Story page, more stories"),
    ],
  },
};

// Admin sidebar, grouped by the part of the website each list changes. A `filter` narrows the one
// "projects" list (and sets the category/song type of new items).
const songs = (genre, label) => ({ id: `songs-${genre}`, label, type: "projects", filter: { category: ["music-videos"], genre: [genre] } });
export const sections = [
  {
    title: "Home Page",
    items: [
      { id: "newRelease", label: "New Release Videos", type: "newRelease" },
      { id: "homeCards", label: "Films / Music / Artists Cards", type: "homeCards" },
      { id: "homeHighlights", label: "Highlights & Songs Heatmap", type: "homeHighlights" },
      { id: "promoVideos", label: "Promo Videos (slider)", type: "promoVideos" },
      { id: "promos", label: "Promo Pages", type: "projects", filter: { category: ["promo"] } },
    ],
  },
  {
    title: "Films",
    items: [
      { id: "films", label: "Films (Story)", type: "projects", filter: { category: ["feature-films"] } },
      { id: "commercials", label: "Commercials & Corporate", type: "projects", filter: { category: ["commercials", "corporate"] } },
      { id: "cast", label: "Cast", type: "actors" },
      { id: "filmsTexts", label: "Titles & Texts (all Films pages)", type: "filmsTexts" },
      { id: "detailTexts", label: "Film, Song & Story Pages: Titles", type: "detailTexts" },
    ],
  },
  {
    title: "Music",
    items: [
      { id: "songs", label: "All Songs", type: "projects", filter: { category: ["music-videos"] } },
      { id: "songs-love-dance", label: "Love & Dance Songs", type: "projects", filter: { category: ["music-videos"], genre: ["love", "dance"] } },
      songs("devotional", "Devotional Songs"),
      songs("punjabi-shabad", "Punjabi Shabad / Gurbani"),
      { id: "live", label: "Live Events", type: "projects", filter: { category: ["live-events"] } },
      { id: "musicTexts", label: "Titles & Texts (all Music pages)", type: "musicTexts" },
    ],
  },
  {
    title: "Classic Songs",
    items: [
      { id: "classics", label: "All Classic Songs", type: "classics" },
      { id: "classics-pop", label: "Pop Songs", type: "classics", filter: { kind: ["pop"] } },
      { id: "classics-ghazal", label: "Ghazals", type: "classics", filter: { kind: ["ghazal"] } },
      { id: "classics-remix", label: "Remixes", type: "classics", filter: { kind: ["remix"] } },
      { id: "classics-bhajan", label: "Bhajans", type: "classics", filter: { kind: ["bhajan"] } },
    ],
  },
  {
    title: "Artists",
    items: [
      { id: "actors", label: "Actors & Actresses", type: "actors" },
      { id: "singers", label: "Singers", type: "talent" },
      { id: "artistsTexts", label: "Star Cast & Introduced By Us", type: "artistsTexts" },
    ],
  },
  {
    title: "About & General",
    items: [
      { id: "team", label: "Meet the Team", type: "team" },
      { id: "awards", label: "Awards", type: "awards" },
      { id: "timeline", label: "Milestones", type: "timeline" },
      { id: "socials", label: "Social Links", type: "socials" },
      { id: "demographics", label: "Footer Demographics", type: "demographics" },
      { id: "companyInfo", label: "Company Info & Page Texts", type: "companyInfo" },
      { id: "services", label: "Services", type: "services" },
      { id: "journey", label: "Journey Stories", type: "journey" },
    ],
  },
];

const youtubeId = (v) => (/^[\w-]{11}$/.test(v) ? v : v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1]);
const isUrl = (v) => {
  try {
    return ["http:", "https:"].includes(new URL(v).protocol);
  } catch {
    return false;
  }
};
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");

// only our own uploaded videos (/api/files/<id>)
const cleanVideo = (v) => (v && typeof v === "object" && typeof v.src === "string" && /^\/api\/files\/[a-f0-9]{24}$/.test(v.src) ? { src: v.src } : undefined);

function cleanImage(v) {
  if (!v || typeof v !== "object" || typeof v.src !== "string") return undefined;
  // only our own uploads (/api/files/<id>) or site-relative paths: never arbitrary external hosts
  if (!/^\/(api\/files\/[a-f0-9]{24}|[\w./-]+)$/.test(v.src)) return undefined;
  const n = (x) => (Number.isFinite(+x) && +x > 0 ? Math.round(+x) : undefined);
  return { src: v.src, alt: str(v.alt, 200), width: n(v.width) ?? 1200, height: n(v.height) ?? 1200 };
}

/** Validates and normalises one item against its type. Unknown keys are dropped. Returns { data, errors }. */
export function clean(typeName, input, depth = 0) {
  const fields = Array.isArray(typeName) ? typeName : contentTypes[typeName]?.fields;
  if (!fields || !input || typeof input !== "object") return { data: null, errors: { _: "Invalid content." } };
  const data = {};
  const errors = {};
  for (const f of fields) {
    const raw = input[f.key];
    let v;
    switch (f.type) {
      case "text":
      case "slug":
      case "textarea": {
        v = str(raw, f.max ?? (f.type === "textarea" ? 8000 : 300)) || undefined;
        if (v && f.views && !/^\d+(\.\d+)?\s*(billion|million)\+?$/i.test(v)) errors[f.key] = "Write it like 2.18 Billion or 446 Million.";
        if (v && f.type === "slug" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) errors[f.key] = "Use lower-case letters, numbers and dashes.";
        break;
      }
      case "number":
        v = raw === "" || raw == null ? undefined : Number(raw);
        if (v !== undefined && (!Number.isFinite(v) || v < 0 || v > 9999)) errors[f.key] = "Enter a valid number.";
        else if (f.experience && v !== undefined && !(Number.isInteger(v) && (v <= 80 || (v >= 1900 && v <= new Date().getFullYear()))))
          errors[f.key] = "Enter the year they started (e.g. 2015) or the number of years (e.g. 5).";
        break;
      case "boolean":
        v = raw === true || raw === "true" ? true : undefined;
        break;
      case "select":
        v = f.options.some((o) => o.value === raw) ? raw : undefined;
        break;
      case "url":
        v = str(raw, 500) || undefined;
        if (v && !isUrl(v)) errors[f.key] = "Enter a full link starting with https://";
        break;
      case "youtube":
        v = str(raw, 300) ? youtubeId(str(raw, 300)) : undefined;
        if (str(raw, 300) && !v) errors[f.key] = "Enter a YouTube video link.";
        break;
      case "image":
        v = cleanImage(raw);
        break;
      case "video":
        v = cleanVideo(raw);
        break;
      case "images":
        v = Array.isArray(raw) ? raw.slice(0, 40).map(cleanImage).filter(Boolean) : undefined;
        if (v && !v.length) v = undefined;
        break;
      case "list": {
        if (!Array.isArray(raw) || depth > 0) break;
        const rows = raw.slice(0, 60).map((r) => clean(f.fields, r, depth + 1));
        const bad = rows.findIndex((r) => Object.keys(r.errors).length);
        if (bad >= 0) errors[f.key] = `Row ${bad + 1}: ${Object.values(rows[bad].errors)[0]}`;
        v = rows.map((r) => r.data).filter((d) => d && Object.keys(d).length);
        if (!v.length) v = undefined;
        break;
      }
    }
    if (v === undefined && f.required && !errors[f.key]) errors[f.key] = "Required.";
    if (v !== undefined) data[f.key] = v;
  }
  const oneOf = !Array.isArray(typeName) && contentTypes[typeName]?.needsOneOf;
  if (oneOf && !oneOf.some((k) => data[k] !== undefined)) errors[oneOf[0]] = "Add a YouTube link or upload a video.";
  return { data, errors };
}
