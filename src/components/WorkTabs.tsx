"use client";

import { Box, Carousel, IconButton, Tabs, useBreakpointValue } from "@chakra-ui/react";
import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { categoryLabel, type Project } from "@/data/projects";
import { gsap } from "@/lib/gsap";
import s from "./WorkTabs.module.css";

type Tab = { value: string; label: string; projects: Project[] };

const arrow = (d: "prev" | "next") => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d={d === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

// Films / Music tabs, each a swipeable slider that advances on its own (not under reduced motion),
// with a play/pause button. Lives on the ivory section the text zoom flies into.
export function WorkTabs({ tabs }: { tabs: Tab[] }) {
  const [value, setValue] = useState(tabs[0].value);
  const perPage = useBreakpointValue({ base: 1, md: 2, lg: 3 }) ?? 1;
  const root = useRef<HTMLDivElement>(null);
  const reduce = useSyncExternalStore(subscribe, () => matchMedia(REDUCE).matches, () => true);

  // Cards of the newly opened tab rise in one after another.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.current!.querySelectorAll(`[data-tab="${value}"] [data-slide]`), {
        autoAlpha: 0,
        y: 50,
        rotateY: -12,
        transformPerspective: 1000,
        duration: 0.9,
        stagger: 0.08,
        ease: "expo.out",
      });
    });
    return () => mm.revert();
  }, [value]);

  return (
    <Tabs.Root ref={root} value={value} onValueChange={(e) => setValue(e.value)} variant="plain" lazyMount unmountOnExit>
      <Tabs.List className={s.list}>
        {tabs.map((t) => (
          <Tabs.Trigger key={t.value} value={t.value} className={s.trigger}>
            {t.label}
            <span className={s.count}>{t.projects.length}</span>
          </Tabs.Trigger>
        ))}
        <Tabs.Indicator className={s.indicator} />
      </Tabs.List>

      {tabs.map((t) => (
        <Tabs.Content key={t.value} value={t.value} data-tab={t.value} pt="10">
          <Carousel.Root
            slideCount={t.projects.length}
            slidesPerPage={Math.min(perPage, t.projects.length)}
            spacing="24px"
            allowMouseDrag
            loop
            autoplay={reduce ? false : { delay: 3500 }}
          >
            <Carousel.ItemGroup>
              {t.projects.map((p, i) => (
                <Carousel.Item key={p.slug} index={i}>
                  <Link href={`/work/${p.slug}`} className={s.slide} data-slide draggable={false}>
                    <span className={s.media}>
                      {p.image ? (
                        <Image src={p.image.src} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 90vw" draggable={false} />
                      ) : (
                        <span className="pending">Still needed</span>
                      )}
                    </span>
                    <span className={s.cat}>
                      {categoryLabel(p.category)}
                      {p.year && ` · ${p.year}`}
                    </span>
                    <span className={s.title}>{p.title}</span>
                    <span className={s.logline}>{p.logline}</span>
                  </Link>
                </Carousel.Item>
              ))}
            </Carousel.ItemGroup>

            <Box className={s.controls}>
              <Carousel.PrevTrigger asChild>
                <IconButton aria-label="Previous" variant="outline" rounded="full" className={s.btn}>
                  {arrow("prev")}
                </IconButton>
              </Carousel.PrevTrigger>
              <Carousel.ProgressText className={s.progress} />
              {!reduce && (
                <Carousel.Context>
                  {(api) => (
                    <Carousel.AutoplayTrigger asChild>
                      <IconButton aria-label={api.isPlaying ? "Pause slideshow" : "Play slideshow"} variant="outline" rounded="full" className={s.btn}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          {api.isPlaying ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" /> : <path d="M8 5.5v13l10.5-6.5z" />}
                        </svg>
                      </IconButton>
                    </Carousel.AutoplayTrigger>
                  )}
                </Carousel.Context>
              )}
              <Carousel.NextTrigger asChild>
                <IconButton aria-label="Next" variant="outline" rounded="full" className={s.btn}>
                  {arrow("next")}
                </IconButton>
              </Carousel.NextTrigger>
            </Box>
          </Carousel.Root>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
