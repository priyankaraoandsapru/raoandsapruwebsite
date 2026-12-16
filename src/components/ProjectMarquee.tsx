"use client";

import { Box, Flex, Marquee } from "@chakra-ui/react";
import type { Project } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";

// Endless horizontal strip of project cards; pauses on hover/focus. Zag's marquee respects reduced motion.
// With fewer than `minForMarquee` projects the cards sit still in a row instead of repeating across the strip.
export function ProjectMarquee({
  projects,
  label,
  reverse = false,
  minForMarquee = 1,
  caption,
}: {
  projects: Project[];
  label: string;
  reverse?: boolean;
  minForMarquee?: number;
  caption?: string; // shown on every card instead of its category
}) {
  if (projects.length < minForMarquee)
    return (
      <Flex as="ul" className="container" aria-label={label} listStyleType="none" my="0" gap="8" wrap="wrap">
        {projects.map((p) => (
          <Box as="li" key={p.slug} w={{ base: "full", sm: "300px" }}>
            <ProjectCard project={p} caption={caption} />
          </Box>
        ))}
      </Flex>
    );
  return (
    <Marquee.Root autoFill pauseOnInteraction reverse={reverse} speed={40} spacing="2rem" aria-label={label}>
      <Marquee.Edge side="start" />
      <Marquee.Viewport>
        <Marquee.Content>
          {projects.map((p) => (
            <Marquee.Item key={p.slug}>
              <Box w={{ base: "240px", md: "300px" }} py="2">
                <ProjectCard project={p} caption={caption} />
              </Box>
            </Marquee.Item>
          ))}
        </Marquee.Content>
      </Marquee.Viewport>
      <Marquee.Edge side="end" />
    </Marquee.Root>
  );
}
