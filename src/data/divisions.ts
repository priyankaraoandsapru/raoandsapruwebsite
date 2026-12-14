// Company divisions: header "Divisions" dropdown, /divisions and /divisions/[slug]. Every division and every
// section of its page is edited in the admin (Divisions); a division shows only the sections it has.

import type { CmsDivision, Image } from "./cmsContent";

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

const paragraphs = (t?: string) => (t ?? "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
const lines = (t?: string) => (t ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
// on-site paths or web links only (the admin's link fields are free text)
const safeHref = (u?: string) => (u && /^(\/(?!\/)|https?:\/\/|mailto:)/i.test(u.trim()) ? u.trim() : undefined);
const pic = (i: Image, alt: string): Pic => ({ src: i.src, alt: i.alt || alt });

/** The divisions, in admin order, shaped for the division pages. */
export function divisionsFrom(admin: CmsDivision[]): CompanyDivision[] {
  return admin.map((a) => {
    const link = safeHref(a.linkUrl);
    const footnote = safeHref(a.footnoteUrl);
    return {
      slug: a.slug,
      title: a.title,
      image: a.image?.src ?? "/samples/camera.jpg",
      heroFilms: lines(a.heroFilms),
      heroGrid: a.heroGrid,
      heroHeadline: a.heroHeading ? { kicker: a.heroKicker ?? "", heading: a.heroHeading } : undefined,
      intro: a.intro,
      overview: paragraphs(a.overview),
      contacts: lines(a.contacts),
      services: lines(a.services),
      heroLogo: a.heroLogo,
      badge: a.badge,
      overviewTitle: a.hideOverviewTitle ? false : a.overviewTitle,
      readMore: a.readMore,
      writeIn: a.writeIn,
      pointOfContact: a.hidePointOfContact ? false : undefined,
      contactEmail: !!a.contactEmail,
      socials: !!a.socials,
      subnav: !!a.subnav,
      talent: !!a.talent,
      testimonials: !!a.testimonials,
      noCta: !!a.noCta,
      overviewButton: a.hideContactButton ? false : undefined,
      link: link ? { href: link, label: a.linkLabel || "Learn more", note: a.linkNote } : undefined,
      footnote: footnote && a.footnoteText ? { text: a.footnoteText, strong: a.footnoteLink || "click here", href: footnote } : undefined,
      notices: a.notices?.map((n) => {
        const href = safeHref(n.buttonUrl);
        return { title: n.title, text: paragraphs(n.text), button: href ? { label: n.buttonLabel || "Learn more", href } : undefined };
      }),
      filmSets: a.filmSets?.map((f) => ({ title: f.title, slugs: lines(f.slugs) })),
      gallery: a.gallery?.length ? { title: a.galleryTitle || "Gallery", shots: a.gallery.map((g) => pic(g, a.title)) } : undefined,
      highlights: a.highlights?.length ? { title: a.highlightsTitle || "Highlights", items: a.highlights.map((h) => ({ ...pic(h.image, a.title), text: h.text })) } : undefined,
      offices: a.offices?.length ? { title: a.officesTitle || "Offices", items: a.offices.map((o) => ({ name: o.name, lines: lines(o.lines) })) } : undefined,
      facilities: a.facilities?.length
        ? [{ title: a.facilitiesTitle || "Facilities", items: a.facilities.map((f) => ({ name: f.name, detail: lines(f.detail), src: f.image?.src })) }]
        : undefined,
      photos: a.photos?.length ? { title: a.photosTitle || "Photos", items: a.photos.map((x) => pic(x, a.title)) } : undefined,
      banner: a.bannerImage && a.bannerHeading ? { title: a.bannerTitle ?? "", src: a.bannerImage.src, heading: a.bannerHeading, text: a.bannerText ?? "" } : undefined,
      steps: a.steps?.length ? { title: a.stepsTitle || "Steps", intro: a.stepsIntro ?? "", items: a.steps } : undefined,
    };
  });
}

export const divisionBySlug = (divisions: CompanyDivision[], slug: string) => divisions.find((d) => d.slug === slug);
