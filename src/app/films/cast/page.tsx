import type { Metadata } from "next";
import { TalentGrid } from "@/components/TalentGrid";
import { getData } from "@/data/getData";

export const metadata: Metadata = {
  title: "Cast of Our Films",
  description: "The actors and actresses in Rao & Sapru Films' feature films and music videos.",
  alternates: { canonical: "/films/cast" },
};

export default async function CastPage() {
  const { actorsList } = await getData();
  return (
    <div className="container page-top section">
      <p className="eyebrow">Rao &amp; Sapru Films</p>
      <h1 className="display">Cast</h1>
      <p className="lead">The actors and actresses who brought our films and songs to life.</p>
      <hr className="rule" />
      <TalentGrid people={actorsList} />
    </div>
  );
}
