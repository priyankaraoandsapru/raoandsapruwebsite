// Singer (RSF Music roster) as edited in the admin ("Singers").
import type { Img } from "./projects";

export type Talent = {
  name: string;
  group: "male" | "female";
  instagram: string;
  image: Img;
  bio?: string;
  since?: number; // the year they started, or (under 100) their years of experience
  rsfProjects?: number; // projects with Rao & Sapru, when set in the admin (else the videos are counted)
  videos?: { title: string; url: string }[];
};
