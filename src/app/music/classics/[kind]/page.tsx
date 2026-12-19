import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SongCard } from "@/components/SongCard";
import { getData } from "@/data/getData";
import { classicKinds, classicUrl, kindTitle } from "@/data/projects";
import s from "@/components/Division.module.css";

export function generateStaticParams() {
  return classicKinds.map((k) => ({ kind: k.slug }));
}

const kindOf = async (params: PageProps<"/music/classics/[kind]">["params"]) => {
  const { kind } = await params;
  return classicKinds.find((k) => k.slug === kind);
};

export async function generateMetadata({ params }: PageProps<"/music/classics/[kind]">): Promise<Metadata> {
  const k = await kindOf(params);
  if (!k) return {};
  return {
    title: `${k.label} · Classic Songs · RSF Music`,
    description: `Classic ${k.label.toLowerCase()} produced & directed by Radhika Rao & Vinay Sapru.`,
    alternates: { canonical: `/music/classics/${k.slug}` },
  };
}

// One type of classic song (pop songs, ghazals, remixes or bhajans), all of them in a grid.
export default async function ClassicKindPage({ params }: PageProps<"/music/classics/[kind]">) {
  const k = await kindOf(params);
  if (!k) notFound();
  const { classics, musicTexts: t } = await getData();
  const items = classics.filter((c) => c.kind === k.id);
  return (
    <div className="container page-top section">
      <p className="eyebrow">
        <Link href="/music/classics" style={{ color: "inherit" }}>
          {t.kindSubtitle}
        </Link>
      </p>
      <h1 className="display">{kindTitle(k, t)}</h1>
      <ul className={s.chips} aria-label="Other classic song types">
        {classicKinds
          .filter((o) => o.id !== k.id)
          .map((o) => (
            <li key={o.id}>
              <Link href={`/music/classics/${o.slug}`} className="btn btn--ghost">
                {kindTitle(o, t)}
              </Link>
            </li>
          ))}
      </ul>
      <hr className="rule" />
      {items.length ? (
        <ul className={s.songGrid}>
          {items.map((c, i) => (
            <li key={`${c.title}-${i}`}>
              <SongCard title={c.title} sub={c.artists} id={c.youtubeId} href={classicUrl(c)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="pending">{k.label} to be added</p>
      )}
    </div>
  );
}
