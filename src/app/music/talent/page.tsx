import type { Metadata } from "next";
import { TalentGrid } from "@/components/TalentGrid";
import { singers } from "@/data/people";
import { talentIntro } from "@/data/talent";

export const metadata: Metadata = {
  title: "RSF Music Singers",
  description: `The RSF Music roster of singers: ${singers.map((p) => p.name).join(", ")}.`,
  alternates: { canonical: "/music/talent" },
};

export default function MusicTalentPage() {
  return (
    <div className="container page-top section">
      <p className="eyebrow">RSF Music</p>
      <h1 className="display">Our Singers</h1>
      <p className="lead">{talentIntro}</p>
      <p className="pending">Roster and representation to be confirmed by the company</p>
      <hr className="rule" />
      <TalentGrid people={singers} base="/music/talent" />
    </div>
  );
}
