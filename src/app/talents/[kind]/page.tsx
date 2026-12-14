import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TalentGrid } from "@/components/TalentGrid";
import { getData } from "@/data/getData";
import { kindByPath, kinds } from "@/data/people";
import { talentIntro } from "@/data/talent";

const intro = {
  actor: "The faces of our films and videos: actors and actresses who have worked with Radhika Rao & Vinay Sapru.",
  singer: talentIntro,
  lyricist: "The lyric writers behind the words of our songs.",
  composer: "The composers behind the music of our films and songs.",
};

export function generateStaticParams() {
  return Object.values(kinds).map((k) => ({ kind: k.path }));
}

export async function generateMetadata({ params }: PageProps<"/talents/[kind]">): Promise<Metadata> {
  const k = kindByPath((await params).kind);
  if (!k) return {};
  return {
    title: `${kinds[k].title} · RSF Talents`,
    description: `${kinds[k].title} who have worked with Rao & Sapru Films: ${(await getData()).peopleOf[k].map((p) => p.name).join(", ")}.`,
    alternates: { canonical: `/talents/${kinds[k].path}` },
  };
}

export default async function KindPage({ params }: PageProps<"/talents/[kind]">) {
  const k = kindByPath((await params).kind);
  if (!k) notFound();
  return (
    <div className="container page-top section">
      <p className="eyebrow">RSF Talents</p>
      <h1 className="display">{kinds[k].title}</h1>
      <p className="lead">{intro[k]}</p>
      {k === "singer" && <p className="pending">Roster and representation to be confirmed by the company</p>}
      <hr className="rule" />
      <TalentGrid people={(await getData()).peopleOf[k]} />
    </div>
  );
}
