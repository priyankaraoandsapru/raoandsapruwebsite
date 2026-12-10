"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import s from "./ShotsGallery.module.css";

export type Shot = { src: string; alt: string };

// One large frame plus a strip of thumbnails; choosing a thumbnail shows it in the large frame.
// Shots that fail to load (e.g. a YouTube frame that doesn't exist) drop out quietly.
export function ShotsGallery({ shots }: { shots: Shot[] }) {
  const [broken, setBroken] = useState<string[]>([]);
  const list = shots.filter((x) => !broken.includes(x.src));
  const [active, setActive] = useState(0);
  const current = list[Math.min(active, list.length - 1)];
  const big = useRef<HTMLDivElement>(null);
  const drop = (src: string) => setBroken((b) => (b.includes(src) ? b : [...b, src]));

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(big.current, { autoAlpha: 0.2, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: "expo.out" });
    });
    return () => mm.revert();
  }, [current?.src]);

  if (!current) return null;
  return (
    <div className={s.gallery}>
      <div className={s.stage}>
        <div ref={big} className={s.big}>
          <Image key={current.src} src={current.src} alt={current.alt} fill sizes="(min-width: 1320px) 1240px, 94vw" onError={() => drop(current.src)} />
        </div>
        <p className={s.count} aria-live="polite">
          {Math.min(active, list.length - 1) + 1} / {list.length}
        </p>
      </div>
      {list.length > 1 && (
        <ul className={s.thumbs} aria-label="Choose a shot">
          {list.map((x, i) => (
            <li key={x.src}>
              <button
                type="button"
                className={s.thumb}
                aria-pressed={x.src === current.src}
                aria-label={`Show shot ${i + 1}: ${x.alt}`}
                onClick={() => setActive(i)}
              >
                <Image src={x.src} alt="" fill sizes="160px" onError={() => drop(x.src)} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
