import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getData } from "@/data/getData";
import { kinds, personUrl } from "@/data/people";
import { classicKinds, classicUrl, genres } from "@/data/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { divisions, projects, peopleOf, stories, classics } = await getData();
  const pages = ["", "/films", "/music", "/films/cast", "/films/journey", "/music/journey", ...genres.map((g) => `/music/${g.slug}`), "/music/classics", ...classicKinds.map((k) => `/music/classics/${k.slug}`), "/artists", ...Object.values(kinds).map((k) => `/artists/${k.path}`), "/commercials", "/work", "/about", "/journey", "/services", "/divisions", ...divisions.map((d) => `/divisions/${d.slug}`), "/contact", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}` })),
    ...projects.map((p) => ({ url: `${site.url}/work/${p.slug}` })),
    ...stories.map((j) => ({ url: `${site.url}/journey/${j.slug}` })),
    ...classics.map((c) => ({ url: `${site.url}${classicUrl(c)}` })),
    ...Object.values(peopleOf).flat().map((p) => ({ url: `${site.url}${personUrl(p)}` })),
  ];
}
