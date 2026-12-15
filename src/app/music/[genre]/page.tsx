import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectMarquee } from "@/components/ProjectMarquee";
import { SongCard } from "@/components/SongCard";
import { getData } from "@/data/getData";
import { classicUrl, genreProjects, genres } from "@/data/projects";
import s from "@/components/Division.module.css";

const intro: Record<string, string> = {
  "love-dance": "Love songs, dance numbers and party anthems directed by Radhika Rao & Vinay Sapru, “who shoot love the best”.",
  devotional: "Devotional songs from RSF Music.",
  "punjabi-shabad": "Punjabi shabad and gurbani from RSF Music.",
};

export function generateStaticParams() {
  return genres.map((g) => ({ genre: g.slug }));
}

const genreOf = async (params: PageProps<"/music/[genre]">["params"]) => {
  const { genre } = await params;
  return genres.find((g) => g.slug === genre);
};

export async function generateMetadata({ params }: PageProps<"/music/[genre]">): Promise<Metadata> {
  const g = await genreOf(params);
  if (!g) return {};
  return { title: `${g.label} · RSF Music`, description: intro[g.id], alternates: { canonical: `/music/${g.slug}` } };
}

export default async function GenrePage({ params }: PageProps<"/music/[genre]">) {
  const g = await genreOf(params);
  if (!g) notFound();
  const { projects, classics } = await getData();
  const items = genreProjects(projects, g);
  // the classic bhajans also belong on Devotional Songs
  const bhajans = g.id === "devotional" ? classics.filter((c) => c.kind === "bhajan") : [];
  return (
    <div className="page-top section">
      <div className="container">
        <p className="eyebrow">RSF Music</p>
        <h1 className="display">{g.label}</h1>
        <p className="lead">{intro[g.id]}</p>
        <hr className="rule" />
      </div>
      {/* the songs as a full-width horizontal strip that slides on its own (pauses on hover) */}
      {items.length > 0 && <ProjectMarquee projects={items} label={g.label} />}
      <div className="container">
        {!items.length && !bhajans.length && (
          <div>
            <p className="h3">New {g.label.toLowerCase()} are on their way.</p>
            <Link href="/music" className="btn btn--ghost">
              Explore all RSF Music
            </Link>
          </div>
        )}
        {bhajans.length > 0 && (
          <section className="section" aria-labelledby="bhajans-title" style={items.length ? undefined : { paddingTop: 0 }}>
            <h2 id="bhajans-title" className="h2">
              <Link href="/music/classics/bhajans" style={{ color: "inherit", textDecoration: "none" }}>
                Bhajans <span style={{ color: "var(--gold)" }}>→</span>
              </Link>
            </h2>
            <ul className={s.songGrid}>
              {bhajans.map((c, i) => (
                <li key={`${c.title}-${i}`}>
                  <SongCard title={c.title} sub={c.artists} id={c.youtubeId} href={classicUrl(c)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
