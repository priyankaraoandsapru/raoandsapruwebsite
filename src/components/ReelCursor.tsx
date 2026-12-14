"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { ReelLoader } from "./ReelLoader";
import s from "./ReelCursor.module.css";

// A small spinning film reel replaces the mouse cursor. Mouse/trackpad on screens 768px+ only, never under reduced motion;
// text fields keep the normal text cursor so the caret position stays obvious.
export function ReelCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Mouse users on a tablet/desktop-width screen only; phones (and any switch to them, e.g. DevTools device
    // mode) keep the normal arrow.
    const mq = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const el = ref.current!;
    const root = document.documentElement;
    const apply = () => {
      root.classList.toggle("reel-cursor", mq.matches);
      if (!mq.matches) el.dataset.state = "off";
    };
    apply();
    mq.addEventListener("change", apply);
    const x = gsap.quickTo(el, "x", { duration: 0.18, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.18, ease: "power3" });

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !mq.matches) return;
      x(e.clientX);
      y(e.clientY);
      const t = e.target as Element;
      el.dataset.state = t.closest("input, textarea, select, [contenteditable]")
        ? "text"
        : t.closest("a, button, [role='tab'], label, summary")
          ? "link"
          : "on";
    };
    // relatedTarget is null when the pointer leaves the window or enters an iframe (e.g. the YouTube player)
    const out = (e: MouseEvent) => {
      if (!e.relatedTarget) el.dataset.state = "off";
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("mouseout", out);
    return () => {
      mq.removeEventListener("change", apply);
      root.classList.remove("reel-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseout", out);
    };
  }, []);

  return (
    <div ref={ref} className={s.cursor} data-state="off" aria-hidden="true">
      <div className={s.inner}>
        <ReelLoader size={24} label={null} />
      </div>
    </div>
  );
}
