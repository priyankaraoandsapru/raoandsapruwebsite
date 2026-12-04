"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

// Scroll-triggered 3D fade/rise. Transform + opacity only; no-op under reduced motion.
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      // 3D tilt-up: content swings in from below like a card being raised toward the viewer
      initial={{ opacity: 0, y: 40, rotateX: 14, transformPerspective: 1200 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, transformPerspective: 1200 }}
      style={{ transformOrigin: "50% 100%" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
