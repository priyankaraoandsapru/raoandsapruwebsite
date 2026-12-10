"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

// Counts a stat like "200+", "1.8B" or "1990" up when it scrolls into view.
// The final value is server-rendered, so crawlers, no-JS and reduced-motion users always see the real number.
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const m = value.match(/^(\D*)([\d.]+)(.*)$/);
    const el = ref.current;
    if (!m || !el) return;
    const [, prefix, num, suffix] = m;
    const target = parseFloat(num);
    const decimals = num.split(".")[1]?.length ?? 0;
    const isYear = !suffix && decimals === 0 && target >= 1900 && target <= 2100;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const state = { v: isYear ? target - 60 : 0 };
      gsap.to(state, {
        v: target,
        duration: 2.2,
        ease: "expo.out",
        onUpdate: () => void (el.textContent = prefix + state.v.toFixed(decimals) + suffix),
        onComplete: () => void (el.textContent = value),
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });
    return () => {
      mm.revert();
      el.textContent = value;
    };
  }, [value]);

  return (
    <span ref={ref} style={{ fontVariantNumeric: "tabular-nums" }}>
      {value}
    </span>
  );
}
