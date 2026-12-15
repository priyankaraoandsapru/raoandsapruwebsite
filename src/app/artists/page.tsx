import type { Metadata } from "next";
import Link from "next/link";
import { TalentGrid } from "@/components/TalentGrid";
import { getData } from "@/data/getData";
import { kinds, type Kind } from "@/data/people";

export const metadata: Metadata = {
  title: "RSF Artists: Actors, Actresses, Singers & Superstars",
  description: "RSF Artists by Rao & Sapru Films: the actors, actresses, singers and superstars behind their films and music.",
  alternates: { canonical: "/artists" },
};

const order: Kind[] = ["actor", "singer", "superstar"];

export default async function ArtistsPage() {
  const { peopleOf, talentIntro } = await getData();
  return (
    <div className="container page-top section">
      <p className="eyebrow">RSF Artists</p>
      <h1 className="display">Our Artists</h1>
      <p className="lead prose">{talentIntro}</p>
      <hr className="rule" />
      {order.map((k) => (
        <section key={k} className="section" aria-labelledby={`t-${k}`} style={{ paddingTop: 0 }}>
          <h2 id={`t-${k}`} className="h2">
            <Link href={`/artists/${kinds[k].path}`} style={{ textDecoration: "none", color: "inherit" }}>
              {kinds[k].title} <span style={{ color: "var(--gold)" }}>→</span>
            </Link>
          </h2>
          <TalentGrid people={peopleOf[k].slice(0, 4)} />
        </section>
      ))}
    </div>
  );
}
