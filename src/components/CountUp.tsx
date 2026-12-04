"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

// Counts a stat like "200+", "1.8B" or "1990" up when it scrolls into view.
// The final value is server-rendered, so crawlers, no-JS and reduced-motion users always see the real number.
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const m = value.match(/^(\D*)([\d.]+)(.*)$/);
    const el = ref.current;
    if (!inView || reduce || !m || !el) return;
    const [, prefix, num, suffix] = m;
    const target = parseFloat(num);
    const decimals = num.split(".")[1]?.length ?? 0;
    const isYear = !suffix && decimals === 0 && target >= 1900 && target <= 2100;
    const controls = animate(isYear ? target - 60 : 0, target, {
      duration: 2.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = prefix + v.toFixed(decimals) + suffix),
    });
    return () => controls.stop();
  }, [inView, reduce, value]);

  return (
    <span ref={ref} style={{ fontVariantNumeric: "tabular-nums" }}>
      {value}
    </span>
  );
}
