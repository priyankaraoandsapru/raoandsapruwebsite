import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SnakeTimeline } from "@/components/SnakeTimeline";
import { site } from "@/config/site";
import { journey, journeyIntro } from "@/data/journey";

export const metadata: Metadata = {
  title: "Our Journey: Stories Behind the Songs",
  description:
    "Behind-the-scenes stories from Radhika Rao & Vinay Sapru: Kinna Sohna, Kaanta Laga, Yaad Piya Ki Aane Lagi, Vaaste, Lut Gaye, the Dabangg songs and more than 200 hit music videos.",
  alternates: { canonical: "/journey" },
  openGraph: { url: "/journey", images: [journey[0].image.src] },
};

const directors = [
  { "@type": "Person", name: "Radhika Rao" },
  { "@type": "Person", name: "Vinay Sapru" },
];

export default function JourneyPage() {
  return (
    <div className="container page-top section">
      <p className="eyebrow">Our journey</p>
      <h1 className="display">Stories behind the songs</h1>
      <p className="lead">{journeyIntro}</p>
      <hr className="rule" />

      <SnakeTimeline
        label="Our journey, story by story"
        headingLevel="h2"
        clamp={5}
        items={journey.map((j, i) => ({
          id: `story-${i + 1}`,
          label: String(i + 1).padStart(2, "0"),
          title: j.title,
          image: j.image,
          long: j.body.join(" ").length > 260,
          text: j.body.map((para) => <p key={para}>{para}</p>),
        }))}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Rao & Sapru Films: Our Journey",
          itemListElement: journey.map((j, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Article",
              headline: j.title,
              articleBody: j.body.join(" "),
              image: new URL(j.image.src, site.url).toString(),
              url: `${site.url}/journey#story-${i + 1}`,
              author: directors,
              publisher: { "@type": "Organization", name: site.legalName },
            },
          })),
        }}
      />
    </div>
  );
}
