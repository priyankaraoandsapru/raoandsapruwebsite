import type { Metadata } from "next";
import Link from "next/link";
import { TalentGrid } from "@/components/TalentGrid";
import { getData } from "@/data/getData";
import { kinds, type Kind } from "@/data/people";
import { talentIntro } from "@/data/talent";

export const metadata: Metadata = {
  title: "RSF Talents: Actors, Singers, Lyric Writers & Composers",
  description: "RSF Talents by Rao & Sapru Films: the actors, singers, lyric writers and composers behind their films and music.",
  alternates: { canonical: "/talents" },
};

const order: Kind[] = ["actor", "singer", "lyricist", "composer"];

export default async function TalentsPage() {
  const { peopleOf } = await getData();
  return (
    <div className="container page-top section">
      <p className="eyebrow">RSF Talents</p>
      <h1 className="display">Our Talents</h1>
      <p className="lead">{talentIntro}</p>
      <hr className="rule" />
      {order.map((k) => (
        <section key={k} className="section" aria-labelledby={`t-${k}`} style={{ paddingTop: 0 }}>
          <h2 id={`t-${k}`} className="h2">
            <Link href={`/talents/${kinds[k].path}`} style={{ textDecoration: "none", color: "inherit" }}>
              {kinds[k].title} <span style={{ color: "var(--gold)" }}>→</span>
            </Link>
          </h2>
          <TalentGrid people={peopleOf[k].slice(0, 4)} />
        </section>
      ))}
    </div>
  );
}
