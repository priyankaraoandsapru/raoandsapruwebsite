// "Our Journey" stories, edited in the admin ("Journey Stories"). Story numbers follow the admin order.
import type { Cms } from "./cmsContent";
import type { Img } from "./projects";

export type StoryDivision = "films" | "music";
export type Story = { n: number; slug: string; title: string; body: string[]; image: Img; divisions: StoryDivision[] };

export const storiesFrom = (journey: NonNullable<Cms["journey"]>): Story[] =>
  journey.map((j, i) => ({
    n: i + 1,
    slug: j.slug,
    title: j.title,
    body: j.body.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean),
    image: j.image,
    divisions: j.showOn === "both" ? ["films", "music"] : [j.showOn],
  }));
export const getStory = (stories: Story[], slug: string) => stories.find((s) => s.slug === slug);
export const storiesFor = (stories: Story[], d: StoryDivision) => stories.filter((s) => s.divisions.includes(d));
