import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { divisions } from "@/data/divisions";
import { stories } from "@/data/journey";
import { kinds, peopleOf, personUrl } from "@/data/people";
import { genres, projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/films", "/music", "/films/cast", "/films/journey", "/music/journey", ...genres.map((g) => `/music/${g.slug}`), "/talents", ...Object.values(kinds).map((k) => `/talents/${k.path}`), "/commercials", "/work", "/about", "/journey", "/services", "/divisions", ...divisions.map((d) => `/divisions/${d.slug}`), "/contact", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}` })),
    ...projects.map((p) => ({ url: `${site.url}/work/${p.slug}` })),
    ...stories.map((j) => ({ url: `${site.url}/journey/${j.slug}` })),
    ...Object.values(peopleOf).flat().map((p) => ({ url: `${site.url}${personUrl(p)}` })),
  ];
}
