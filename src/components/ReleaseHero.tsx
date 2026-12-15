"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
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

const CREDIT = "Songs written, produced, composed & directed by Rao & Sapru";

// Home hero: brand line with links, then two players side by side, the new release a little larger:
// "Our New Releases" (muted autoplay) and "Our Greatest Hits" (the first hit set in the admin; poster + play button).
export function ReleaseHero({ release }: { release: NewRelease }) {
  const { youtubeId, title, previous = [], more = [], pages = {} } = release;
  const first = [...previous, ...more][0];
  const hit = first && { id: first.youtubeId, title: first.title };
  // reduced motion: no autoplay, the poster + play button instead
  const reduce = useSyncExternalStore(subscribe, () => matchMedia(REDUCE).matches, () => false);
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(q("[data-word]"), { yPercent: 110, rotateX: -60, duration: 1.2, stagger: 0.08 })
        .from(q("[data-fade]"), { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.08 }, "<0.2")
        .from(q("[data-screen]"), { autoAlpha: 0, y: 50, duration: 1.3, stagger: 0.15 }, "<");
    });
    return () => mm.revert();
  }, []);

  const embed = (id: string, sound: boolean) =>
    `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1${sound ? "" : `&mute=1&loop=1&playlist=${id}`}`;
  const frame = (id: string, t: string, sound: boolean) => (
    <iframe
      key={id}
      className={s.player}
      src={embed(id, sound)}
      title={t}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
  const heading = (words: string[], id: string, As: "h1" | "h2") => (
    <As id={id} className={s.title}>
      {words.map((w) => (
        <span key={w} className={s.mask}>
          <span data-word className={s.word}>
            {w}
          </span>
        </span>
      ))}
    </As>
  );
  const songPage = (id: string, t: string) =>
    pages[id] && (
      <Link href={pages[id]} className={s.pageLink}>
        Song page<span className="sr-only">: {t}</span> →
      </Link>
    );

  return (
    <section ref={root} className={s.hero} aria-labelledby="release-title">
      <div className={s.inner}>
        <p className={s.brand} data-fade>
          <Link href="/about" className={s.brandName}>
            Rao &amp; Sapru
          </Link>
          <span className={s.brandLine}>
            <Link href="/films">Films</Link> <span aria-hidden="true">·</span> <Link href="/music">Music</Link>{" "}
            <span aria-hidden="true">·</span> <Link href="/artists">Artists</Link>
          </span>
        </p>

        <div className={s.stage}>
          <div className={s.col}>
            {heading(["Our", "New", "Releases"], "release-title", "h1")}
            <div className={s.screen} data-screen>
              {reduce ? <YouTubePlayer id={youtubeId} title={title} preload /> : frame(youtubeId, title, false)}
            </div>
            <p className={s.credit} data-fade>
              {CREDIT}
            </p>
            <p className={s.caption} data-fade>
              {title} {songPage(youtubeId, title)}
            </p>
          </div>

          {hit && (
            <div className={s.col}>
              {heading(["Our", "Greatest", "Hits"], "hits-title", "h2")}
              <div className={s.screen} data-screen>
                <YouTubePlayer id={hit.id} title={hit.title} />
              </div>
              <p className={s.credit} data-fade>
                {CREDIT}
              </p>
              <p className={s.caption} data-fade>
                {hit.title} {songPage(hit.id, hit.title)}
              </p>
            </div>
          )}
        </div>

        <a href="#divisions" className={s.cue} data-fade>
          <span>Scroll</span>
          <span className={s.cueLine} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
