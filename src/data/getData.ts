// Everything the pages show, built from the admin content (getCms, cached until the next Publish) with the
// built-in content as fallback. Pages call `await getData()`; React's cache() builds it once per request.
import { cache } from "react";
import { builtinNewRelease, builtinSocials } from "@/config/site";
import { getCms } from "./cmsContent";
import { builtinAwards, builtinFounders, builtinTimeline } from "./content";
import { divisionsFrom } from "./divisions";
import { buildPeople } from "./people";
import { builtinProjects } from "./projects";
import { builtinTalent } from "./talent";

export const getData = cache(async () => {
  const cms = await getCms();
  const projects = cms.projects ?? builtinProjects;
  const talent = cms.talent ?? builtinTalent;
  return {
    projects,
    talent,
    ...buildPeople(projects, talent, cms),
    founders: cms.team ?? builtinFounders,
    awards: cms.awards ?? builtinAwards,
    timeline: cms.timeline ?? builtinTimeline,
    socials: cms.socials ?? builtinSocials,
    newRelease: { ...builtinNewRelease, ...cms.newRelease },
    homeCards: cms.homeCards ?? null,
    divisions: divisionsFrom(cms.divisions),
  };
});

export type SiteData = Awaited<ReturnType<typeof getData>>;
