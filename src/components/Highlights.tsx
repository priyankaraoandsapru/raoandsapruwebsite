import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { PersonRow } from "@/data/cmsContent";
import { getData } from "@/data/getData";
import { viewsInMillions } from "@/data/projects";
import { squarify } from "@/lib/squarify";
import { CountUp } from "./CountUp";
import { platformIcon } from "./Footer";
import { SectionHead } from "./Headings";
import { everyone, personCard } from "./ProfileSections";
import s from "./Highlights.module.css";

const pct = (n: number) => `${n.toFixed(3)}%`;

// Home page: what the company has delivered, in one section. The record film and the totals, a heatmap of the songs
// (size and colour = YouTube views), then the stars and singers. All edited in the admin (Home Page → Highlights).
export async function Highlights() {
  const { highlights: t, projects, demographics, peopleOf } = await getData();
  if (!t.title) return null;
  const totals = (demographics?.rows ?? []).filter((r) => r.big && r.after);
  const songs = (t.songs ?? []).filter((x) => viewsInMillions(x.views) > 0).sort((a, b) => viewsInMillions(b.views) - viewsInMillions(a.views));
  const views = songs.map((x) => viewsInMillions(x.views));
  // laid out as if the frame were narrower than it is (2.2 and 0.5), so the boxes come out wide like the pictures
  const wide = squarify(views, 1.45);
  const tall = squarify(views, 0.36);
  const people = everyone(peopleOf);
  const faces = (title: string | undefined, rows: PersonRow[] = []) =>
    rows.length > 0 && (
      <div>
        {title && <h3 className={s.label}>{title}</h3>}
        <ul className={s.faces}>
          {rows.map((row) => {
            const p = personCard(row, people);
            const face = (
              <>
                <span className={s.photo}>{p.image && <Image src={p.image.src} alt="" fill sizes="(min-width: 900px) 100px, 30vw" />}</span>
                <span>{p.name}</span>
              </>
            );
            return (
              <li key={p.name}>
                {p.href ? (
                  <Link href={p.href} className={s.face}>
                    {face}
                  </Link>
                ) : (
                  <span className={s.face}>{face}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );

  return (
    <section className="container section" aria-labelledby="highlights-title">
      <SectionHead id="highlights-title" sub={t.subtitle} title={t.title} />
      {t.text && <p className="lead">{t.text}</p>}
      <div className={s.top}>
        {t.filmTitle && (
          <Link href={t.filmLink?.startsWith("/") ? t.filmLink : "/films"} className={s.film}>
            {t.filmImage && (
              <span className={s.poster} style={{ aspectRatio: `${t.filmImage.width} / ${t.filmImage.height}` }}>
                <Image src={t.filmImage.src} alt={t.filmImage.alt ?? ""} fill sizes="(min-width: 900px) 260px, 40vw" />
              </span>
            )}
            <span>
              <span className={s.filmTitle}>{t.filmTitle}</span>
              {t.filmValue && (
                <span className={s.big}>
                  <CountUp value={t.filmValue} />
                </span>
              )}
              {t.filmText && <span className={s.small}>{t.filmText}</span>}
            </span>
          </Link>
        )}
        {totals.map((r) => (
          <p key={r.before} className={s.total}>
            <span className={s.big}>
              <CountUp value={r.after!} />
            </span>
            <span className={s.small}>
              {r.before} {r.platform && platformIcon[r.platform]}
            </span>
          </p>
        ))}
      </div>

      {songs.length > 0 && (
        <div>
          <div className={s.mapHead}>
            {t.songsTitle && <h3 className={s.label}>{t.songsTitle}</h3>}
            {songs.length > 1 && (
              <p className={s.legend}>
                {songs.at(-1)!.views} <span className={s.ramp} aria-hidden="true" /> {songs[0].views}
              </p>
            )}
          </div>
          <ol className={s.map}>
            {songs.map((p, i) => {
              const heat = views[i] / views[0];
              const project = projects.find((x) => p.link === `/work/${x.slug}`);
              const image = p.image ?? project?.image;
              const [a, b] = [wide[i], tall[i]];
              const box = {
                "--x": pct(a.x), "--y": pct(a.y), "--w": pct(a.w), "--h": pct(a.h),
                "--tx": pct(b.x), "--ty": pct(b.y), "--tw": pct(b.w), "--th": pct(b.h),
                "--heat": pct(heat * 100),
              } as CSSProperties;
              return (
                <li key={`${p.title}-${i}`} style={box} className={s.cell}>
                  <Link
                    href={p.link?.startsWith("/") ? p.link : "/music"}
                    className={`${s.tile} ${heat > 0.55 ? s.hot : ""} ${heat < 0.35 ? s.cool : ""}`}
                    title={`${p.title} · ${p.views} views`}
                  >
                    {image && (
                      <span className={s.art}>
                        <Image src={image.src} alt="" fill sizes="(min-width: 900px) 35vw, 60vw" />
                      </span>
                    )}
                    <span className={s.words}>
                      <span className={s.views}>{p.views}</span>
                      <span className={s.song}>{p.title}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className={s.people}>
        {faces(t.starsTitle, t.stars)}
        {faces(t.singersTitle, t.singers)}
      </div>
    </section>
  );
}
