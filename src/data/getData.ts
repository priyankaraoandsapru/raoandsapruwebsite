// Everything the pages show, from the admin content (getCms: cached until the next Publish). The website has no
// built-in copy of any content. Pages call `await getData()`; React's cache() builds it once per request.
import { cache } from "react";
import { getCms, startingDemographics, startingTexts } from "./cmsContent";
import { divisionsFrom } from "./divisions";
import { storiesFrom } from "./journey";
import { buildPeople } from "./people";
import { projectVideos } from "./projects";

const lines = (t?: string) => (t ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

export const getData = cache(async () => {
  const cms = await getCms();
  const highlights = cms.homeHighlights ?? startingTexts.homeHighlights;
  // a song's views come from the one "Most viewed songs" list
  const views = new Map(highlights.songs?.map((x) => [x.link, x.views]));
  const projects = (cms.projects ?? []).map((p) => ({ ...p, views: views.get(`/work/${p.slug}`) }));
  const talent = cms.talent ?? [];
  const info = cms.companyInfo;
  return {
    projects,
    talent,
    ...buildPeople(projects, talent, cms),
    founders: cms.team ?? [],
    awards: cms.awards ?? [],
    timeline: cms.timeline ?? [],
    socials: cms.socials ?? [],
    // each release links to the project page that has the same YouTube video
    newRelease: cms.newRelease
      ? { ...cms.newRelease, pages: Object.fromEntries(projects.flatMap((p) => projectVideos(p).map((v) => [v.id, `/work/${p.slug}`])).reverse()) }
      : null,
    homeCards: cms.homeCards ?? null,
    demographics: cms.demographics ?? startingDemographics,
    highlights,
    filmsTexts: cms.filmsTexts ?? startingTexts.filmsTexts,
    musicTexts: cms.musicTexts ?? startingTexts.musicTexts,
    artistsTexts: cms.artistsTexts ?? startingTexts.artistsTexts,
    detailTexts: cms.detailTexts ?? startingTexts.detailTexts,
    divisions: divisionsFrom(cms.divisions ?? []),
    services: (cms.services ?? []).map((s) => ({ ...s, deliverables: lines(s.deliverables) })),
    stories: storiesFrom(cms.journey ?? []),
    classics: cms.classics ?? [],
    promoVideos: cms.promoVideos ?? [],
    credit: cms.credit?.name ? cms.credit : { name: "Gautam Prasad", url: "https://portfolio-one-theta-ir9w19ku3v.vercel.app/" },
    contact: {
      approved: !!info?.showContacts,
      phones: (info?.phones ?? []).map((p) => ({ label: p.number, tel: p.number.replace(/[^\d+]/g, "") })),
      emails: info?.emails ?? [],
      email: info?.emails?.[0]?.address ?? "", // general enquiries
      address: info?.address ?? "",
      ...mapLinks(info?.address, info?.mapUrl),
    },
    intro: { heading: info?.aboutHeading ?? "", body: info?.aboutBody ?? "", more: info?.aboutMore },
    journeyIntro: info?.journeyIntro ?? "",
    talentIntro: info?.talentIntro ?? "",
  };
});

// Google Maps without an API key: the admin's own link (or an address search) to open, and an embeddable map.
function mapLinks(address = "", mapUrl = "") {
  const q = encodeURIComponent(address.replace(/\s+/g, " ").trim());
  return {
    mapUrl: /^https:\/\//.test(mapUrl) ? mapUrl : q ? `https://www.google.com/maps/search/?api=1&query=${q}` : "",
    mapEmbed: q ? `https://www.google.com/maps?q=${q}&output=embed` : "",
  };
}

export type SiteData = Awaited<ReturnType<typeof getData>>;

// Cache Components needs at least one param per dynamic route at build time. When a list is empty (everything
// deleted in the admin, or a new section not filled yet) build one placeholder page, which shows "not found".
export const atLeastOne = <T extends Record<string, string>>(params: T[], placeholder: T) => (params.length ? params : [placeholder]);
