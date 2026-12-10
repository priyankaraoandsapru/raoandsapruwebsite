import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { JourneyList } from "@/components/JourneyList";
import { site } from "@/config/site";
import { journey, journeyIntro, stories } from "@/data/journey";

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

      <JourneyList stories={stories} label="Our journey, story by story" />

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
              url: `${site.url}/journey/${stories[i].slug}`,
              author: directors,
              publisher: { "@type": "Organization", name: site.legalName },
            },
          })),
        }}
      />
    </div>
  );
}
