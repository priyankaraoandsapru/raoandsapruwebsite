import type { Metadata } from "next";
import Link from "next/link";
import { AutoSlider } from "@/components/AutoSlider";
import { SongCard } from "@/components/SongCard";
import { getData } from "@/data/getData";
import { classicKinds, classicUrl } from "@/data/projects";
import s from "@/components/Division.module.css";

export const metadata: Metadata = {
  title: "Classic Songs · RSF Music",
  description: "Our classics: pop songs, ghazals, remixes and bhajans produced and directed by Radhika Rao & Vinay Sapru.",
  alternates: { canonical: "/music/classics" },
};

// Every classic song, a sliding strip per type, each type also on its own page.
export default async function ClassicsPage() {
  const { classics } = await getData();
  return (
    <>
      <div className="container page-top section">
        <p className="eyebrow">RSF Music · Our classics</p>
        <h1 className="display">Classic Songs</h1>
        <p className="lead">Pop songs, ghazals, remixes and bhajans produced and directed by Radhika Rao &amp; Vinay Sapru.</p>
        <ul className={s.chips} aria-label="Classic songs by type">
          {classicKinds.map((k) => (
            <li key={k.id}>
              <Link href={`/music/classics/${k.slug}`} className="btn btn--ghost">
                {k.label}
              </Link>
            </li>
          ))}
        </ul>
        <hr className="rule" />
      </div>
      {classicKinds.map((k, i) => {
        const items = classics.filter((c) => c.kind === k.id);
        return items.length ? (
          <section key={k.id} className="section" aria-labelledby={`classic-${k.id}`} style={{ paddingTop: 0 }}>
            <div className="container">
              <h2 id={`classic-${k.id}`} className="h2">
                <Link href={`/music/classics/${k.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                  {k.label} <span style={{ color: "var(--gold)" }}>→</span>
                </Link>
              </h2>
            </div>
            <AutoSlider label={k.label} reverse={i % 2 === 1}>
              {items.map((c, j) => (
                <SongCard key={`${c.title}-${j}`} title={c.title} sub={c.artists} id={c.youtubeId} href={classicUrl(c)} />
              ))}
            </AutoSlider>
          </section>
        ) : null;
      })}
      {!classics.length && (
        <div className="container section">
          <p className="pending">Classic songs to be added</p>
        </div>
      )}
    </>
  );
}
