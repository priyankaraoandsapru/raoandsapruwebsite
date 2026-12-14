import type { Metadata } from "next";
import { JourneyList } from "@/components/JourneyList";
import { getData } from "@/data/getData";
import { storiesFor } from "@/data/journey";

export const metadata: Metadata = {
  title: "Music journey",
  description: "Behind-the-scenes stories of the hit songs directed by Radhika Rao & Vinay Sapru.",
  alternates: { canonical: "/music/journey" },
};

export default async function MusicJourneyPage() {
  const list = storiesFor((await getData()).stories, "music");
  return (
    <div className="container page-top section">
      <p className="eyebrow">RSF Music · Our journey</p>
      <h1 className="display">Stories behind the songs</h1>
      <p className="lead">Behind the scenes of 200+ hit songs: Kinna Sohna, Kaanta Laga, Yaad Piya Ki Aane Lagi, Vaaste, Lut Gaye and more.</p>
      <hr className="rule" />
      <JourneyList stories={list} label="Music journey, story by story" />
    </div>
  );
}
