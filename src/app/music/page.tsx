import type { Metadata } from "next";
import Link from "next/link";
import { AutoSlider } from "@/components/AutoSlider";
import { BigNumbers, LiveShoots, LoveDanceSongs, OurClassics, Tape } from "@/components/ProfileSections";
import { PageHead, SectionHead } from "@/components/Headings";
import { ProjectMarquee } from "@/components/ProjectMarquee";
import { SongCard } from "@/components/SongCard";
import { TextZoom } from "@/components/TextZoom";
import { getData } from "@/data/getData";
import { categoryLabel, divisionProjects, youtubeId } from "@/data/projects";
import s from "@/components/Division.module.css";

export const metadata: Metadata = {
  title: "RSF Music",
  description:
    "RSF Music by Rao & Sapru Films: music videos, feature-film songs, live events & promos, including Lut Gaye, Vaaste, Teri Aankhon Mein & the Dabangg songs.",
  alternates: { canonical: "/music" },
};

export default async function MusicPage() {
  const { projects, musicTexts: t } = await getData();
  const all = divisionProjects(projects, "music");
  // Every song with a YouTube link in the portfolio, newest project first.
  const songs = [...all]
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
    .flatMap((p) =>
      [
        ...(p.videos ?? []),
        ...(p.officialUrl ? [{ title: p.title, url: p.officialUrl }] : []),
      ].map((v) => ({ ...v, from: p.title, id: youtubeId(v.url) })),
    )
    .filter((v): v is typeof v & { id: string } => !!v.id);

  return (
    <>
      <section className="container page-top section">
        <div className={s.intro}>
          <div>
            <PageHead sub={t.pageSubtitle} title={t.pageTitle} text={t.pageText} />
          </div>
        </div>
        <Tape text={t.tape} />
      </section>
      <BigNumbers />

      <LoveDanceSongs />
      <OurClassics />
      <LiveShoots />

      {/* Promos run as a horizontal strip. */}
      {(["promo"] as const).map((id) => {
        const items = all.filter((p) => p.category === id);
        return items.length ? (
          <section
            key={id}
            id={id === "promo" ? "promo" : undefined}
            className="section"
            aria-labelledby={`${id}-title`}
          >
            <div className="container">
              <SectionHead id={`${id}-title`} sub={t.promoSubtitle} title={t.promoTitle} />
            </div>
            <ProjectMarquee
              projects={items}
              label={categoryLabel(id)}
            />
          </section>
        ) : null;
      })}

      {songs.length > 0 && (
        <section className="section" aria-labelledby="songs-title">
          <div className="container">
            <SectionHead id="songs-title" sub={t.songsSubtitle} title={t.songsTitle} />
          </div>
          <AutoSlider label="The songs" reverse>
            {songs.map((v) => (
              <SongCard key={v.id} title={v.title} sub={v.from} id={v.id} url={v.url} />
            ))}
          </AutoSlider>
        </section>
      )}

      {/* Dark → ivory: fly through the "I" of HITS. */}
      <TextZoom words={t.zoom} color="#f5f1e9" />
      <section
        className="section section--ivory"
        style={{ textAlign: "center" }}
      >
        <div className="container">
          <SectionHead id="more-title" sub={t.moreSubtitle} title={t.moreTitle} />
          <Link
            href="/films"
            className="btn btn--ghost"
            style={{ color: "var(--ink)" }}
          >
            Go to Rao &amp; Sapru Films
          </Link>
        </div>
      </section>
    </>
  );
}
