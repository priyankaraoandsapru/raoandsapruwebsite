import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/Headings";
import { StarsAndIntroduced } from "@/components/ProfileSections";
import { TalentGrid } from "@/components/TalentGrid";
import { getData } from "@/data/getData";
import { kinds, type Kind } from "@/data/people";

export const metadata: Metadata = {
  title: "RSF Artists: Actors, Actresses & Singers",
  description: "RSF Artists by Rao & Sapru Films: the actors, actresses & singers behind their films & music.",
  alternates: { canonical: "/artists" },
};

const order: Kind[] = ["actor", "singer"];

export default async function ArtistsPage() {
  const { peopleOf, talentIntro, artistsTexts: t } = await getData();
  return (
    <>
    <div className="container page-top">
      <PageHead sub={t.pageSubtitle} title={t.pageTitle} />
      <p className="lead prose">{talentIntro}</p>
      <hr className="rule" />
    </div>
    <StarsAndIntroduced />
    <div className="container section">
      {order.map((k) => (
        <section key={k} className="section" aria-labelledby={`t-${k}`} style={{ paddingTop: 0 }}>
          {k === "actor" && t.actorsSubtitle && <p className="eyebrow">{t.actorsSubtitle}</p>}
          <h2 id={`t-${k}`} className="h2">
            <Link href={`/artists/${kinds[k].path}`} style={{ textDecoration: "none", color: "inherit" }}>
              {kinds[k].title} <span style={{ color: "var(--gold)" }}>→</span>
            </Link>
          </h2>
          <TalentGrid people={peopleOf[k].slice(0, 4)} />
        </section>
      ))}
    </div>
    </>
  );
}
