import type { Metadata } from "next";
import { PageHead } from "@/components/Headings";
import { JourneyList } from "@/components/JourneyList";
import { getData } from "@/data/getData";
import { storiesFor } from "@/data/journey";

export const metadata: Metadata = {
  title: "Music journey",
  description: "Behind-the-scenes stories of the hit songs directed by Radhika Rao & Vinay Sapru.",
  alternates: { canonical: "/music/journey" },
};

export default async function MusicJourneyPage() {
  const { stories, musicTexts: t } = await getData();
  const list = storiesFor(stories, "music");
  return (
    <div className="container page-top section">
      <PageHead sub={t.journeySubtitle} title={t.journeyTitle} text={t.journeyText} />
      <hr className="rule" />
      <JourneyList stories={list} label="Music journey, story by story" />
    </div>
  );
}
