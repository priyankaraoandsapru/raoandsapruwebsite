import type { Metadata } from "next";
import { JourneyList } from "@/components/JourneyList";
import { storiesFor } from "@/data/journey";

export const metadata: Metadata = {
  title: "Films journey",
  description: "Stories behind the feature films of Radhika Rao & Vinay Sapru.",
  alternates: { canonical: "/films/journey" },
};

export default function FilmsJourneyPage() {
  const list = storiesFor("films");
  return (
    <div className="container page-top section">
      <p className="eyebrow">Rao &amp; Sapru Films · Our journey</p>
      <h1 className="display">The journey of our films</h1>
      <p className="lead">Stories behind Radhika Rao &amp; Vinay Sapru&rsquo;s feature films, from Lucky: No Time for Love to Sanam Teri Kasam.</p>
      <hr className="rule" />
      <JourneyList stories={list} label="Films journey, story by story" />
    </div>
  );
}
