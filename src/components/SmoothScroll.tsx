"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// Inertial wheel scrolling site-wide, driven by GSAP's ticker so ScrollTrigger scrubs stay in sync.
// Off for reduced-motion users; touch keeps native scrolling.
export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const first = useRef(true);

  // Re-measure every scroll trigger when the page height changes (images, sliders, marquees settling),
  // otherwise triggers below the change fire at stale positions, or never.
  useEffect(() => {
    let last = document.body.scrollHeight;
    let t: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      if (document.body.scrollHeight === last) return;
      last = document.body.scrollHeight;
      clearTimeout(t);
      t = setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(document.body);
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.1, anchors: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  // A new page starts at the top. ScrollTrigger otherwise restores the previous page's scroll position
  // when it re-measures, and Lenis keeps gliding toward its old target.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    ScrollTrigger.clearScrollMemory();
    if (location.hash) {
      // a link to a section of another page: measure the new page first, then go there
      const id = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const section = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (!section) return;
        lenis.current?.resize();
        lenis.current?.scrollTo(section, { immediate: true, force: true });
        if (!lenis.current) section.scrollIntoView();
      });
      return () => cancelAnimationFrame(id);
    }
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
