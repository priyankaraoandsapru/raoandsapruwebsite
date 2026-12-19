import type { Metadata } from "next";
import { PageHead } from "@/components/Headings";
import { JourneyList } from "@/components/JourneyList";
import { getData } from "@/data/getData";
import { storiesFor } from "@/data/journey";

export const metadata: Metadata = {
  title: "Films journey",
  description: "Stories behind the feature films of Radhika Rao & Vinay Sapru.",
  alternates: { canonical: "/films/journey" },
};

export default async function FilmsJourneyPage() {
  const { stories, filmsTexts: t } = await getData();
  const list = storiesFor(stories, "films");
  return (
    <div className="container page-top section">
      <PageHead sub={t.journeySubtitle} title={t.journeyTitle} text={t.journeyText} />
      <hr className="rule" />
      <JourneyList stories={list} label="Films journey, story by story" />
    </div>
  );
}
