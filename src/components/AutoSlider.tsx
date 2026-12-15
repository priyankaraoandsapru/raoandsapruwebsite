"use client";

import { Box, Marquee } from "@chakra-ui/react";
import { Children } from "react";

// Endless horizontal strip of any cards (like ProjectMarquee); pauses on hover/focus, respects reduced motion.
export function AutoSlider({ children, label, width = { base: "260px", md: "320px" }, reverse = false }: {
  children: React.ReactNode;
  label: string;
  width?: { base: string; md: string };
  reverse?: boolean;
}) {
  return (
    <Marquee.Root autoFill pauseOnInteraction reverse={reverse} speed={40} spacing="2rem" aria-label={label}>
      <Marquee.Edge side="start" />
      <Marquee.Viewport>
        <Marquee.Content>
          {Children.toArray(children).map((child, i) => (
            <Marquee.Item key={i}>
              <Box w={width} py="2">
                {child}
              </Box>
            </Marquee.Item>
          ))}
        </Marquee.Content>
      </Marquee.Viewport>
      <Marquee.Edge side="end" />
    </Marquee.Root>
  );
}
