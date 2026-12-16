"use client";

import { Box, Marquee } from "@chakra-ui/react";
import { Children, useState } from "react";

// Endless horizontal strip of any cards (like ProjectMarquee); pauses on hover/focus, respects reduced motion.
// Pressing a button or video inside (e.g. to play it) stops it for good, so a playing video doesn't slide away.
export function AutoSlider({ children, label, width = { base: "260px", md: "320px" }, reverse = false }: {
  children: React.ReactNode;
  label: string;
  width?: { base: string; md: string };
  reverse?: boolean;
}) {
  const [stopped, setStopped] = useState(false);
  return (
    <Marquee.Root
      autoFill
      pauseOnInteraction
      paused={stopped || undefined}
      onClickCapture={(e) => (e.target as Element).closest("button, video") && setStopped(true)}
      reverse={reverse}
      speed={40}
      spacing="2rem"
      aria-label={label}
    >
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
