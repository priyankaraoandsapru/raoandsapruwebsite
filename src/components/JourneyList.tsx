import type { Story } from "@/data/journey";
import { SnakeTimeline } from "./SnakeTimeline";

// Journey stories as the serpentine timeline; each card opens the story's own page.
export function JourneyList({ stories, label }: { stories: Story[]; label: string }) {
  return (
    <SnakeTimeline
      label={label}
      headingLevel="h2"
      clamp={4}
      items={stories.map((j, i) => ({
        id: `story-${j.n}`,
        label: String(i + 1).padStart(2, "0"),
        title: j.title,
        image: j.image,
        href: `/journey/${j.slug}`,
        text: <p>{j.body[0]}</p>,
      }))}
    />
  );
}
