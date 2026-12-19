import type { Metadata } from "next";
import { PageHead } from "@/components/Headings";
import { JsonLd } from "@/components/JsonLd";
import { JourneyList } from "@/components/JourneyList";
import { site } from "@/config/site";
import { getData } from "@/data/getData";

export async function generateMetadata(): Promise<Metadata> {
  const { stories } = await getData();
  return {
    title: "Our Journey: Stories Behind the Songs",
    description:
      "Behind-the-scenes stories from Radhika Rao & Vinay Sapru: Kinna Sohna, Kaanta Laga, Yaad Piya Ki Aane Lagi, Vaaste, Lut Gaye, the Dabangg songs & more than 200 hit music videos.",
    alternates: { canonical: "/journey" },
    openGraph: { url: "/journey", images: stories[0] ? [stories[0].image.src] : undefined },
  };
}

const directors = [
  { "@type": "Person", name: "Radhika Rao" },
  { "@type": "Person", name: "Vinay Sapru" },
];

export default async function JourneyPage() {
  const { stories, journeyIntro, detailTexts: t } = await getData();
  return (
    <div className="container page-top section">
      <PageHead sub={t.storiesSubtitle} title={t.storiesTitle} />
      <p className="lead prose">{journeyIntro}</p>
      <hr className="rule" />

      <JourneyList stories={stories} label="Our journey, story by story" />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Rao & Sapru Films: Our Journey",
          itemListElement: stories.map((j, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Article",
              headline: j.title,
              articleBody: j.body.join(" "),
              image: new URL(j.image.src, site.url).toString(),
              url: `${site.url}/journey/${j.slug}`,
              author: directors,
              publisher: { "@type": "Organization", name: site.legalName },
            },
          })),
        }}
      />
    </div>
  );
}
