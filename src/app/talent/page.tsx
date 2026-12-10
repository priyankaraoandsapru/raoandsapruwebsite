import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { TalentGrid } from "@/components/TalentGrid";
import { site } from "@/config/site";
import { actorsList, singers } from "@/data/people";
import { talentIntro } from "@/data/talent";

export const metadata: Metadata = {
  title: "Talent: Singers & Actors",
  description: `RSF Music's singers (${singers.map((p) => p.name).join(", ")}) and the actors who appear in Rao & Sapru Films' work.`,
  alternates: { canonical: "/talent" },
  openGraph: { url: "/talent", images: singers[0]?.photo ? [singers[0].photo.src] : undefined },
};

// All talent in one place; inside Films or Music the header links to /films/talent or /music/talent instead.
export default function TalentPage() {
  return (
    <div className="container page-top section">
      <p className="eyebrow">Talent</p>
      <h1 className="display">Our Talent</h1>
      <p className="lead">{talentIntro}</p>
      <hr className="rule" />

      <section aria-labelledby="singers" className="section">
        <h2 id="singers" className="h2">
          Singers · <Link href="/music/talent" className="text-link">RSF Music</Link>
        </h2>
        <TalentGrid people={singers} base="/music/talent" />
      </section>

      <section aria-labelledby="actors" className="section">
        <h2 id="actors" className="h2">
          Actors · <Link href="/films/talent" className="text-link">Our films</Link>
        </h2>
        <TalentGrid people={actorsList} base="/films/talent" />
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "RSF Music talent roster",
          itemListElement: singers.map((t, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Person",
              name: t.name,
              jobTitle: "Singer",
              url: `${site.url}/music/talent/${t.slug}`,
              image: t.photo && new URL(t.photo.src, site.url).toString(),
              sameAs: t.instagram ? [t.instagram] : undefined,
              affiliation: { "@type": "Organization", name: site.legalName },
            },
          })),
        }}
      />
    </div>
  );
}
