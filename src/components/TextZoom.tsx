"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import s from "./TextZoom.module.css";

type Props = {
  /** 2–3 short words, one per stacked line. Wrap the letter to fly through in [brackets], e.g. "H[I]T". */
  lines?: string[];
  /** The same as one text from the admin, a line per word: "H[i]ts On Repeat". */
  words?: string;
  /** Must match the next section's background so the hand-off is seamless. */
  color: string;
  /** Final scale of the heading. Raise it if the letter's colour doesn't fill the screen. */
  zoom?: number;
  /** Pinned scroll distance, in % of the viewport height (desktop, then phones). */
  distance?: { desktop: number; mobile: number };
};

// Scroll-scrubbed "fly through the letter" transition: the heading pins, scales toward a solid stroke of one
// letter until its colour fills the screen, and that colour becomes the next section's background.
export function TextZoom({ words = "", lines: fixed, color, zoom = 50, distance = { desktop: 220, mobile: 130 } }: Props) {
  const marked = /\[.\]/.test(words) ? words : words.replace(/\S/, "[$&]");
  const lines = fixed ?? marked.split(/\s+/).filter(Boolean);
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const target = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", mobile: "(max-width: 767px)" },
      (ctx) => {
        const { motion, mobile } = ctx.conditions as { motion: boolean; mobile: boolean };
        if (!motion || !target.current) return; // reduced motion: the heading stays static, no pin, no zoom
        const h = heading.current!;
        const t = target.current;
        // Zoom into the middle of the target letter's stem. offset* ignore transforms, so this stays
        // correct when ScrollTrigger re-measures mid-zoom (resize, font swap). force3D: false keeps the
        // glyph re-rasterised (sharp) instead of stretching a GPU bitmap.
        // offsetWidth includes the (negative) letter-spacing, which is not part of the glyph: add it back.
        const origin = () => {
          const ls = parseFloat(getComputedStyle(t).letterSpacing) || 0;
          return `${t.offsetLeft + (t.offsetWidth - ls) / 2}px ${t.offsetTop + t.offsetHeight * 0.55}px`;
        };

        gsap
          .timeline({
            scrollTrigger: {
              trigger: section.current,
              start: "top top",
              end: `+=${mobile ? distance.mobile : distance.desktop}%`,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(h, { scale: 1, transformOrigin: origin }, { scale: zoom, transformOrigin: origin, ease: "power3.in", duration: 1, force3D: false })
          // Insurance for the last few percent: whatever the glyph doesn't cover turns the same colour.
          .to(section.current, { backgroundColor: color, ease: "none", duration: 0.12 }, 0.88)
          .to(h, { autoAlpha: 0, ease: "none", duration: 0.04 }, 0.96);
      },
    );
    return () => mm.revert();
  }, [words, color, zoom, distance.desktop, distance.mobile]);

  if (!lines.length) return null;
  return (
    <section ref={section} className={s.zoom} style={{ "--zoom-color": color } as React.CSSProperties}>
      <h2 ref={heading} className={s.heading}>
        {lines.map((line) => {
          const m = line.match(/^(.*)\[(.)\](.*)$/);
          return (
            <span key={line} className={s.line}>
              {m ? (
                <>
                  {m[1]}
                  <span ref={target}>{m[2]}</span>
                  {m[3]}
                </>
              ) : (
                line
              )}
            </span>
          );
        })}
      </h2>
    </section>
  );
}
