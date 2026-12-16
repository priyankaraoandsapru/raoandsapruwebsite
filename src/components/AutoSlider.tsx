"use client";

import { Box, Marquee } from "@chakra-ui/react";
import { Children, useEffect, useRef, useState } from "react";

// Endless horizontal strip of any cards (like ProjectMarquee); pauses on hover/focus, respects reduced motion.
// It also holds still while a video inside it is playing (YouTube or uploaded), and slides on when it pauses or ends.
export function AutoSlider({ children, label, width = { base: "260px", md: "320px" }, reverse = false }: {
  children: React.ReactNode;
  label: string;
  width?: { base: string; md: string };
  reverse?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(0); // how many videos inside are playing
  const [hovered, setHovered] = useState(false); // pointer / focus on it (reported by the marquee itself)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const playingNow = new Set<EventTarget>();
    const update = (target: EventTarget | null, on: boolean) => {
      if (!target) return;
      if (on) playingNow.add(target);
      else playingNow.delete(target);
      setPlaying(playingNow.size);
    };
    const onState = (e: Event) => update(e.target, (e as CustomEvent<{ playing: boolean }>).detail.playing);
    const onPlay = (e: Event) => update(e.target, true);
    const onStop = (e: Event) => update(e.target, false);
    el.addEventListener("videostate", onState);
    // media events don't bubble: listen in the capture phase for uploaded <video>s
    el.addEventListener("play", onPlay, true);
    el.addEventListener("pause", onStop, true);
    el.addEventListener("ended", onStop, true);
    return () => {
      el.removeEventListener("videostate", onState);
      el.removeEventListener("play", onPlay, true);
      el.removeEventListener("pause", onStop, true);
      el.removeEventListener("ended", onStop, true);
    };
  }, []);
  return (
    <div ref={root}>
    <Marquee.Root
      autoFill
      pauseOnInteraction
      paused={playing > 0 || hovered}
      onPauseChange={(d) => setHovered(d.paused)}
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
    </div>
  );
}
