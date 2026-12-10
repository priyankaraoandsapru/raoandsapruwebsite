"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { site } from "@/config/site";
import { gsap } from "@/lib/gsap";
import s from "./ReleaseHero.module.css";
import { YouTubePlayer } from "./YouTubePlayer";

// Home hero: "Our New Release" over the latest YouTube video.
export function ReleaseHero() {
  const { youtubeId: id, title } = site.newRelease;
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(q("[data-word]"), { yPercent: 110, rotateX: -60, duration: 1.2, stagger: 0.08 })
        .from(q("[data-fade]"), { autoAlpha: 0, y: 16, duration: 0.9 }, "<0.3")
        .from(q("[data-screen]"), { autoAlpha: 0, y: 60, duration: 1.4 }, "<");
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={s.hero} aria-labelledby="release-title">
      <div className={`container ${s.inner}`}>
        {/* The landing has no header, so the brand mark leads the page. */}
        <Link href="/" className={s.brand} data-fade aria-label={`${site.name}, home`}>
          <Image src={site.logo.src} alt="" width={56} height={56} preload />
          <span>
            Rao &amp; Sapru Films <span className={s.dot}>·</span> RSF Music
          </span>
        </Link>
        <h1 id="release-title" className={s.title}>
          {["Our", "New", "Release"].map((w) => (
            <span key={w} className={s.mask}>
              <span data-word className={s.word}>
                {w}
              </span>
            </span>
          ))}
        </h1>

        <div className={s.stage}>
          <div className={s.screen} data-screen>
            <YouTubePlayer id={id} title={title} preload />
          </div>
        </div>

        <a href="#divisions" className={s.cue} data-fade>
          <span>Scroll</span>
          <span className={s.cueLine} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
