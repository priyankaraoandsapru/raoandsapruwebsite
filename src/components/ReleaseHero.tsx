"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { NewRelease } from "@/config/site";
import { gsap } from "@/lib/gsap";
import s from "./ReleaseHero.module.css";
import { YouTubePlayer } from "./YouTubePlayer";

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

// Home hero: brand line, "Our New Releases", the new release playing (muted autoplay) in the centre,
// more releases on both sides: click one to play it in the centre.
export function ReleaseHero({ release }: { release: NewRelease }) {
  const { youtubeId, title, previous = [], more = [], pages = {} } = release;
  const [current, setCurrent] = useState({ id: youtubeId, title, sound: false });
  // reduced motion: no autoplay, the poster + play button instead
  const reduce = useSyncExternalStore(subscribe, () => matchMedia(REDUCE).matches, () => false);
  // right side: the admin's "more releases", else the next two earlier releases
  const right = (more.length ? more : previous.slice(2)).slice(0, 2);
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(q("[data-word]"), { yPercent: 110, rotateX: -60, duration: 1.2, stagger: 0.08 })
        .from(q("[data-fade]"), { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.08 }, "<0.2")
        .from(q("[data-screen]"), { autoAlpha: 0, y: 50, duration: 1.3 }, "<")
        .from(q("[data-side]"), { autoAlpha: 0, x: (i: number, el: Element) => (el.getAttribute("data-side") === "left" ? -40 : 40), duration: 1.1, stagger: 0.1 }, "<0.2");
    });
    return () => mm.revert();
  }, []);

  const thumb = (v: { title: string; youtubeId: string }, side: "left" | "right") => (
    <li key={v.youtubeId} data-side={side}>
      <button
        type="button"
        className={s.thumb}
        aria-pressed={current.id === v.youtubeId}
        onClick={() => setCurrent({ id: v.youtubeId, title: v.title, sound: true })}
      >
        <span className={s.thumbImg}>
          <Image src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" fill sizes="(min-width: 1024px) 16vw, 45vw" />
          <span className={s.play} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M8 5.5v13l10.5-6.5z" />
            </svg>
          </span>
        </span>
        <span className={s.thumbTitle}>
          <span className="sr-only">Play </span>
          {v.title}
        </span>
      </button>
      {pages[v.youtubeId] && (
        <Link href={pages[v.youtubeId]} className={s.pageLink}>
          Song page<span className="sr-only">: {v.title}</span> →
        </Link>
      )}
    </li>
  );

  const autoplaySrc = (id: string, sound: boolean) =>
    `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1${sound ? "" : `&mute=1&loop=1&playlist=${id}`}`;

  return (
    <section ref={root} className={s.hero} aria-labelledby="release-title">
      <div className={s.inner}>
        <p className={s.brand} data-fade>
          <span className={s.brandName}>Rao &amp; Sapru</span>
          <span className={s.brandLine}>
            Films <span aria-hidden="true">·</span> Music <span aria-hidden="true">·</span> Artists
          </span>
        </p>
        <h1 id="release-title" className={s.title}>
          {["Our", "New", "Releases"].map((w) => (
            <span key={w} className={s.mask}>
              <span data-word className={s.word}>
                {w}
              </span>
            </span>
          ))}
        </h1>

        <div className={s.stage}>
          {/* earlier releases: play in the big player */}
          <ul className={`${s.side} ${s.left}`} aria-label="Earlier releases">
            {previous.slice(0, 2).map((v) => thumb(v, "left"))}
          </ul>

          <div className={s.screen} data-screen>
            {reduce && !current.sound ? (
              <YouTubePlayer id={current.id} title={current.title} preload />
            ) : (
              <iframe
                key={current.id}
                className={s.player}
                src={autoplaySrc(current.id, current.sound)}
                title={current.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            )}
          </div>

          {/* more releases: play in the big player */}
          <ul className={`${s.side} ${s.right}`} aria-label="More releases">
            {right.map((v) => thumb(v, "right"))}
          </ul>
        </div>
        <p className={s.caption} data-fade>
          Now playing: {current.title}
          {pages[current.id] && (
            <>
              {" "}
              <span aria-hidden="true">·</span>{" "}
              <Link href={pages[current.id]} className={s.pageLink}>
                Song page →
              </Link>
            </>
          )}
        </p>

        <a href="#divisions" className={s.cue} data-fade>
          <span>Scroll</span>
          <span className={s.cueLine} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
