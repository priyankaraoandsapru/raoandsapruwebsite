import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarqueeGrid } from "@/components/MarqueeGrid";
import { getData } from "@/data/getData";
import { genreProjects, genres } from "@/data/projects";

const intro: Record<string, string> = {
  love: "Love songs directed by Radhika Rao & Vinay Sapru, “who shoot love the best”.",
  dance: "Dance numbers, party anthems and hook steps from RSF Music.",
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
  const items = genreProjects((await getData()).projects, g.id);
  return (
    <div className="container page-top section">
      <p className="eyebrow">RSF Music</p>
      <h1 className="display">{g.label}</h1>
      <p className="lead">{intro[g.id]}</p>
      <hr className="rule" />
      {items.length ? (
        <MarqueeGrid projects={items} />
      ) : (
        <div>
          <p className="h3">New {g.label.toLowerCase()} are on their way.</p>
          <Link href="/music" className="btn btn--ghost">
            Explore all RSF Music
          </Link>
        </div>
      )}
    </div>
  );
}
