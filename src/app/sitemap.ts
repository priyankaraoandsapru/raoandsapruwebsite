import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { stories } from "@/data/journey";
import { actorsList, singers } from "@/data/people";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/films", "/music", "/films/journey", "/music/journey", "/films/talent", "/music/talent", "/commercials", "/work", "/about", "/journey", "/talent", "/services", "/contact", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}` })),
    ...projects.map((p) => ({ url: `${site.url}/work/${p.slug}` })),
    ...stories.map((j) => ({ url: `${site.url}/journey/${j.slug}` })),
    ...actorsList.map((p) => ({ url: `${site.url}/films/talent/${p.slug}` })),
    ...singers.map((p) => ({ url: `${site.url}/music/talent/${p.slug}` })),
  ];
}
