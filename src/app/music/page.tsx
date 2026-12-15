import type { Metadata } from "next";
import Link from "next/link";
import { AutoSlider } from "@/components/AutoSlider";
import { Reveal } from "@/components/Reveal";
import { ProjectMarquee } from "@/components/ProjectMarquee";
import { SongCard } from "@/components/SongCard";
import { TextZoom } from "@/components/TextZoom";
import { getData } from "@/data/getData";
import { categoryLabel, classicKinds, classicUrl, divisionProjects, youtubeId } from "@/data/projects";
import s from "@/components/Division.module.css";

export const metadata: Metadata = {
  title: "RSF Music",
  description:
    "RSF Music by Rao & Sapru Films: music videos, feature-film songs, live events and promos, including Lut Gaye, Vaaste, Teri Aankhon Mein and the Dabangg songs.",
  alternates: { canonical: "/music" },
};

export default async function MusicPage() {
  const { projects, classics } = await getData();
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
            <p className="eyebrow">Rao &amp; Sapru Films</p>
            <h1 className="display">RSF Music</h1>
            <p className="lead">
              Over 200 songs &amp; videos written, directed and produced by
              Radhika Rao &amp; Vinay Sapru.
            </p>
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
      </section>

      {/* music videos slide sideways on their own, like the strips below */}
      <section
        className="section"
        aria-labelledby="music-videos-title"
        style={{ paddingTop: 0 }}
      >
        <div className="container">
          <h2 id="music-videos-title" className="h2">
            {categoryLabel("music-videos")}
          </h2>
        </div>
        <ProjectMarquee
          projects={all.filter((p) => p.category === "music-videos")}
          label={categoryLabel("music-videos")}
        />
      </section>

      {/* Our Classics: pop songs, ghazals, remixes and bhajans, each with its own page */}
      {classics.length > 0 && (
        <section className="section" aria-labelledby="classics-title" style={{ paddingTop: 0 }}>
          <div className="container">
            <p className="eyebrow">Our classics</p>
            <h2 id="classics-title" className="h2">
              <Link href="/music/classics" style={{ color: "inherit", textDecoration: "none" }}>
                Classic Songs <span style={{ color: "var(--gold)" }}>→</span>
              </Link>
            </h2>
            <ul className={s.chips} aria-label="Classic songs by type">
              {classicKinds.map((k) => (
                <li key={k.id}>
                  <Link href={`/music/classics/${k.slug}`} className="btn btn--ghost">
                    {k.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <AutoSlider label="Classic songs">
            {classics.map((c, i) => (
              <SongCard key={`${c.title}-${i}`} title={c.title} sub={c.artists} id={c.youtubeId} href={classicUrl(c)} />
            ))}
          </AutoSlider>
        </section>
      )}

      {/* Live events and promos run as horizontal strips, in opposite directions. */}
      {(["live-events", "promo"] as const).map((id, i) => {
        const items = all.filter((p) => p.category === id);
        return items.length ? (
          <section
            key={id}
            id={id === "promo" ? "promo" : undefined}
            className="section"
            aria-labelledby={`${id}-title`}
          >
            <div className="container">
              <Reveal>
                <p className="eyebrow">{items.length} projects</p>
                <h2 id={`${id}-title`} className="h2">
                  {categoryLabel(id)}
                </h2>
              </Reveal>
            </div>
            <ProjectMarquee
              projects={items}
              label={categoryLabel(id)}
              reverse={i % 2 === 1}
            />
          </section>
        ) : null;
      })}

      {songs.length > 0 && (
        <section className="section" aria-labelledby="songs-title">
          <div className="container">
            <p className="eyebrow">Watch</p>
            <h2 id="songs-title" className="h2">
              The songs
            </h2>
          </div>
          <AutoSlider label="The songs" reverse>
            {songs.map((v) => (
              <SongCard key={v.id} title={v.title} sub={v.from} id={v.id} url={v.url} />
            ))}
          </AutoSlider>
        </section>
      )}

      {/* Dark → ivory: fly through the "I" of HITS. */}
      <TextZoom lines={["H[i]ts", "On", "Repeat"]} color="#f5f1e9" />
      <section
        className="section section--ivory"
        style={{ textAlign: "center" }}
      >
        <div className="container">
          <p className="eyebrow">Also from the studio</p>
          <h2 className="h2">See the feature films</h2>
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
