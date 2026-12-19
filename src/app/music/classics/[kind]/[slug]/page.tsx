import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SongCard } from "@/components/SongCard";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { atLeastOne, getData } from "@/data/getData";
import { classicKinds, classicSlug, classicUrl, kindTitle } from "@/data/projects";
import s from "@/components/Division.module.css";
import p from "./song.module.css";

export async function generateStaticParams() {
  const { classics } = await getData();
  return atLeastOne(
    classics.map((c) => ({ kind: classicKinds.find((k) => k.id === c.kind)!.slug, slug: classicSlug(c) })),
    { kind: "pop-songs", slug: "none" },
  );
}

const find = async (params: PageProps<"/music/classics/[kind]/[slug]">["params"]) => {
  const { kind, slug } = await params;
  const k = classicKinds.find((x) => x.slug === kind);
  const { classics } = await getData();
  const song = k && classics.find((c) => c.kind === k.id && classicSlug(c) === slug);
  return { k, song, others: k ? classics.filter((c) => c.kind === k.id && c !== song) : [] };
};

// a classic song without its own text: one line from what the admin has
const aboutOf = (c: { title: string; artists?: string; about?: string }, type: string) =>
  c.about || `${c.title} is a classic ${type}${c.artists ? ` by ${c.artists}` : ""}, produced & directed by Radhika Rao & Vinay Sapru.`;

export async function generateMetadata({ params }: PageProps<"/music/classics/[kind]/[slug]">): Promise<Metadata> {
  const { k, song } = await find(params);
  if (!k || !song) return {};
  return {
    title: `${song.title} · ${k.label} · RSF Music`,
    description: aboutOf(song, k.label.replace(/e?s$/, "").toLowerCase()).slice(0, 160),
    alternates: { canonical: classicUrl(song) },
    openGraph: { images: song.youtubeId ? [`https://i.ytimg.com/vi/${song.youtubeId}/hqdefault.jpg`] : undefined },
  };
}

// One classic song: its video, who sang it, a few lines about it and more of the same type.
export default async function ClassicSongPage({ params }: PageProps<"/music/classics/[kind]/[slug]">) {
  const { k, song, others } = await find(params);
  if (!k || !song) notFound();
  const { musicTexts: t } = await getData();
  return (
    <article className="container page-top section">
      <nav aria-label="Breadcrumb" className="eyebrow">
        <Link href="/music/classics" style={{ color: "inherit" }}>
          {t.kindSubtitle}
        </Link>{" "}
        <span aria-hidden="true">/</span>{" "}
        <Link href={`/music/classics/${k.slug}`} style={{ color: "inherit" }}>
          {kindTitle(k, t)}
        </Link>
      </nav>
      <h1 className="display display--detail">{song.title}</h1>
      {song.artists && <p className="lead">{song.artists}</p>}
      <div className={p.layout}>
        <div className={p.screen}>
          {song.youtubeId ? (
            <YouTubePlayer id={song.youtubeId} title={song.title} preload />
          ) : (
            <span className={`pending ${p.noVideo}`}>Video to be added</span>
          )}
        </div>
        <div>
          <dl className={p.facts}>
            <div>
              <dt>Type</dt>
              <dd>{k.label.replace(/e?s$/, "")}</dd>
            </div>
            {song.artists && (
              <div>
                <dt>Singers / Featuring</dt>
                <dd>{song.artists}</dd>
              </div>
            )}
            <div>
              <dt>Produced &amp; Directed By</dt>
              <dd>Radhika Rao &amp; Vinay Sapru</dd>
            </div>
          </dl>
          <p className="prose">{aboutOf(song, k.label.replace(/e?s$/, "").toLowerCase())}</p>
          {song.youtubeId && (
            <a href={`https://www.youtube.com/watch?v=${song.youtubeId}`} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
              Watch on YouTube<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
      {others.length > 0 && (
        <section className="section" aria-labelledby="more-title" style={{ paddingBottom: 0 }}>
          <h2 id="more-title" className="h2">
            {t.moreClassicsTitle}
          </h2>
          <ul className={s.songGrid}>
            {others.slice(0, 8).map((c, i) => (
              <li key={`${c.title}-${i}`}>
                <SongCard title={c.title} sub={c.artists} id={c.youtubeId} href={classicUrl(c)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
