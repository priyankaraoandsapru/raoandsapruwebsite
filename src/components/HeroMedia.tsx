"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { site } from "@/config/site";
import s from "./Hero.module.css";

const Emblem3D = dynamic(() => import("./Emblem3D"), { ssr: false });

// Showreel when an approved file exists; otherwise the 3D emblem on capable desktops, else a static fallback.
export function HeroMedia() {
  const reduce = useReducedMotion();
  const [allow3D, setAllow3D] = useState(false);
  const { mp4, webm, poster } = site.showreel;

  useEffect(() => {
    if (reduce || mp4 || webm) return;
    const capable =
      window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches &&
      (navigator.hardwareConcurrency ?? 2) >= 4;
    if (!capable) return;
    // Wait for idle so 3D never competes with the hero text (LCP).
    const id = "requestIdleCallback" in window ? requestIdleCallback(() => setAllow3D(true)) : setTimeout(() => setAllow3D(true), 1200);
    return () => ("cancelIdleCallback" in window ? cancelIdleCallback(id as number) : clearTimeout(id));
  }, [reduce, mp4, webm]);

  if (mp4 || webm) {
    return (
      <video
        className={s.video}
        autoPlay={!reduce}
        muted
        loop
        playsInline
        controls
        preload="metadata"
        poster={poster || undefined}
        aria-label="Rao & Sapru Films showreel"
      >
        {webm && <source src={webm} type="video/webm" />}
        {mp4 && <source src={mp4} type="video/mp4" />}
      </video>
    );
  }

  return (
    <div className={s.emblem} aria-hidden="true">
      {allow3D ? <Emblem3D /> : <div className={s.staticReel} />}
    </div>
  );
}
