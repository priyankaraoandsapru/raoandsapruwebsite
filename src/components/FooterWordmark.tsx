"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import s from "./FooterWordmark.module.css";

const TEXT = "Rao & Sapru";

// Footer closing wordmark: letters flip in one by one from the centre when scrolled into view, then a
// slow gold glow ripples across them; each letter lifts on hover. Static text for reduced motion / no JS.
export function FooterWordmark() {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(ref.current!.querySelectorAll("[data-ch]"), {
        autoAlpha: 0,
        yPercent: 90,
        rotateX: -90,
        transformPerspective: 800,
        transformOrigin: "50% 100%",
        duration: 1.1,
        ease: "back.out(1.6)",
        stagger: { each: 0.07, from: "center" },
        scrollTrigger: { trigger: ref.current, start: "top 95%", once: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <p ref={ref} className={s.mark} aria-hidden="true">
      {[...TEXT].map((c, i) => (
        <span key={i} data-ch className={s.ch} style={{ "--i": i } as React.CSSProperties}>
          {c === " " ? " " : c}
        </span>
      ))}
    </p>
  );
}
