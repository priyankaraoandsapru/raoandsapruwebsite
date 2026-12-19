import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/Headings";
import { BigNumbers, LoveDanceSongs } from "@/components/ProfileSections";
import { ProjectMarquee } from "@/components/ProjectMarquee";
import { SongCard } from "@/components/SongCard";
import { getData } from "@/data/getData";
import { classicUrl, genreProjects, genres } from "@/data/projects";
import s from "@/components/Division.module.css";

const intro: Record<string, string> = {
  "love-dance": "Love songs, dance numbers & party anthems directed by Radhika Rao & Vinay Sapru, “who shoot love the best”.",
  devotional: "Devotional songs from RSF Music.",
  "punjabi-shabad": "Punjabi shabad & gurbani from RSF Music.",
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
  const { projects, classics, musicTexts: t } = await getData();
  const head = {
    "love-dance": { sub: t.loveDanceSubtitle, title: t.loveDanceTitle, text: t.loveDanceText },
    devotional: { sub: t.devotionalSubtitle, title: t.devotionalTitle, text: t.devotionalText },
    "punjabi-shabad": { sub: t.punjabiSubtitle, title: t.punjabiTitle, text: t.punjabiText },
  }[g.id];
  const loveDance = g.id === "love-dance";
  // the songs already in the Love / Dance Songs sections don't repeat in the strip
  const items = genreProjects(projects, g).filter((p) => !loveDance || (!p.views && !t.filmSongs?.some((x) => x.slug === p.slug)));
  // the classic bhajans also belong on Devotional Songs
  const bhajans = g.id === "devotional" ? classics.filter((c) => c.kind === "bhajan") : [];
  return (
    <div className="page-top section">
      <div className="container">
        <PageHead {...head} />
        <hr className="rule" />
      </div>
      {loveDance && (
        <>
          <BigNumbers />
          <LoveDanceSongs />
        </>
      )}
      {/* the songs as a full-width horizontal strip that slides on its own (pauses on hover) */}
      {items.length > 0 && <ProjectMarquee projects={items} label={g.label} />}
      <div className="container">
        {!items.length && !bhajans.length && !loveDance && (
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
                {t.bhajansTitle || "Bhajans"} <span style={{ color: "var(--gold)" }}>→</span>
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
