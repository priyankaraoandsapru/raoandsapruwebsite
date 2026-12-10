import type { Metadata } from "next";
import { TalentGrid } from "@/components/TalentGrid";
import { actorsList } from "@/data/people";

export const metadata: Metadata = {
  title: "Actors in Our Films",
  description: "Actors and actresses who have worked with directors Radhika Rao & Vinay Sapru in Rao & Sapru Films' feature films and music videos.",
  alternates: { canonical: "/films/talent" },
};

export default function FilmsTalentPage() {
  return (
    <div className="container page-top section">
      <p className="eyebrow">Rao &amp; Sapru Films</p>
      <h1 className="display">Actors &amp; Actresses</h1>
      <p className="lead">The faces of our films and videos: actors and actresses who have worked with Radhika Rao &amp; Vinay Sapru.</p>
      <hr className="rule" />
      <TalentGrid people={actorsList} base="/films/talent" />
    </div>
  );
}
