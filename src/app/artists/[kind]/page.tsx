import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TalentGrid } from "@/components/TalentGrid";
import { getData } from "@/data/getData";
import { kindByPath, kinds } from "@/data/people";

const intro = {
  actor: "The faces of our films & videos: actors & actresses who have worked with Radhika Rao & Vinay Sapru.",
  singer: "",
};

export function generateStaticParams() {
  return Object.values(kinds).map((k) => ({ kind: k.path }));
}

export async function generateMetadata({ params }: PageProps<"/artists/[kind]">): Promise<Metadata> {
  const k = kindByPath((await params).kind);
  if (!k) return {};
  return {
    title: `${kinds[k].title} · RSF Artists`,
    description: `${kinds[k].title} who have worked with Rao & Sapru Films: ${(await getData()).peopleOf[k].map((p) => p.name).join(", ")}.`,
    alternates: { canonical: `/artists/${kinds[k].path}` },
  };
}

export default async function KindPage({ params }: PageProps<"/artists/[kind]">) {
  const k = kindByPath((await params).kind);
  if (!k) notFound();
  const { peopleOf, talentIntro, artistsTexts } = await getData();
  return (
    <div className="container page-top section">
      <p className="eyebrow">{(k === "actor" && artistsTexts.actorsSubtitle) || "RSF Artists"}</p>
      <h1 className="display">{kinds[k].title}</h1>
      <p className="lead prose">{k === "singer" ? talentIntro : intro[k]}</p>
      {k === "singer" && <p className="pending">Roster & representation to be confirmed by the company</p>}
      <hr className="rule" />
      <TalentGrid people={peopleOf[k]} />
    </div>
  );
}
