import type { Metadata } from "next";
import { PageHead } from "@/components/Headings";
import { People } from "@/components/ProfileSections";
import { TalentGrid } from "@/components/TalentGrid";
import { getData } from "@/data/getData";

export const metadata: Metadata = {
  title: "Cast of Our Films",
  description: "The actors & actresses in Rao & Sapru Films' feature films & music videos.",
  alternates: { canonical: "/films/cast" },
};

export default async function CastPage() {
  const { actorsList, filmsTexts: t } = await getData();
  return (
    <>
    <div className="container page-top">
      <PageHead sub={t.castSubtitle} title={t.castTitle} text={t.castText} />
      <hr className="rule" />
    </div>
    <People id="star-cast" sub={t.starCastSubtitle} title={t.starCastTitle} rows={t.starCast} />
    <div className="container section">
      <TalentGrid people={actorsList} />
    </div>
    </>
  );
}
