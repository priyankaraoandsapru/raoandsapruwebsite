"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";

// Scroll-triggered 3D fade/rise. Transform + opacity only; content is server-rendered visible, so no-JS and
// reduced-motion users always see it.
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 3D tilt-up: content swings in from below like a card being raised toward the viewer
      gsap.from(ref.current, {
        autoAlpha: 0,
        y: 40,
        rotateX: 14,
        transformPerspective: 1200,
        transformOrigin: "50% 100%",
        duration: 0.9,
        delay,
        ease: "expo.out",
        scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
      });
    });
    return () => mm.revert();
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
