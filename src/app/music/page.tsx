import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MarqueeGrid } from "@/components/MarqueeGrid";
import { Reveal } from "@/components/Reveal";
import { ProjectMarquee } from "@/components/ProjectMarquee";
import { TextZoom } from "@/components/TextZoom";
import { getData } from "@/data/getData";
import { categoryLabel, divisionProjects, youtubeId } from "@/data/projects";
import s from "@/components/Division.module.css";

export const metadata: Metadata = {
  title: "RSF Music",
  description:
    "RSF Music by Rao & Sapru Films: music videos, feature-film songs, live events and promos, including Lut Gaye, Vaaste, Teri Aankhon Mein and the Dabangg songs.",
  alternates: { canonical: "/music" },
};

export default async function MusicPage() {
  const { projects } = await getData();
  const all = divisionProjects(projects, "music");
  // Every song with a YouTube link in the portfolio, newest project first.
  const songs = [...all]
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
    .flatMap((p) => [...(p.videos ?? []), ...(p.officialUrl ? [{ title: p.title, url: p.officialUrl }] : [])].map((v) => ({ ...v, from: p.title, id: youtubeId(v.url) })))
    .filter((v): v is typeof v & { id: string } => !!v.id);

  return (
    <>
      <section className="container page-top section">
        <div className={s.intro}>
          <div>
            <p className="eyebrow">Rao &amp; Sapru Films</p>
            <h1 className="display">RSF Music</h1>
            <p className="lead">Music videos, feature-film songs, live events and promos, directed by Radhika Rao &amp; Vinay Sapru since 1990.</p>
          </div>
          <dl className={s.facts}>
            <div>
              <dt>Projects</dt>
              <dd>{all.length}</dd>
            </div>
            <div>
              <dt>Songs to watch</dt>
              <dd>{songs.length}</dd>
            </div>
          </dl>
        </div>
        <hr className="rule" />

        <h2 className="h2">{categoryLabel("music-videos")}</h2>
        <MarqueeGrid projects={all.filter((p) => p.category === "music-videos")} />
      </section>

      {/* Live events and promos run as horizontal strips, in opposite directions. */}
      {(["live-events", "promo"] as const).map((id, i) => {
        const items = all.filter((p) => p.category === id);
        return items.length ? (
          <section key={id} id={id === "promo" ? "promo" : undefined} className="section" aria-labelledby={`${id}-title`}>
            <div className="container">
              <Reveal>
                <p className="eyebrow">{items.length} projects</p>
                <h2 id={`${id}-title`} className="h2">
                  {categoryLabel(id)}
                </h2>
              </Reveal>
            </div>
            <ProjectMarquee projects={items} label={categoryLabel(id)} reverse={i % 2 === 1} />
          </section>
        ) : null;
      })}

      {songs.length > 0 && (
        <section className="container section" aria-labelledby="songs-title">
          <p className="eyebrow">Watch</p>
          <h2 id="songs-title" className="h2">
            The songs
          </h2>
          <ul className={s.songs}>
            {songs.map((v) => (
              <li key={v.id}>
                <Reveal>
                  <a href={v.url} target="_blank" rel="noopener noreferrer" className={s.song}>
                    <span className={s.thumb}>
                      <Image src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 92vw" />
                    </span>
                    <span className={s.songTitle}>{v.title}</span>
                    <span className={s.songFrom}>
                      {v.from} ↗<span className="sr-only"> (opens YouTube in a new tab)</span>
                    </span>
                  </a>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Dark → ivory: fly through the "I" of HITS. */}
      <TextZoom lines={["H[i]ts", "On", "Repeat"]} color="#f5f1e9" />
      <section className="section section--ivory" style={{ textAlign: "center" }}>
        <div className="container">
          <p className="eyebrow">Also from the studio</p>
          <h2 className="h2">See the feature films</h2>
          <Link href="/films" className="btn btn--ghost" style={{ color: "var(--ink)" }}>
            Go to Rao &amp; Sapru Films
          </Link>
        </div>
      </section>
    </>
  );
}
