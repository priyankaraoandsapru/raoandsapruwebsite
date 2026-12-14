import type { Metadata } from "next";
import { AwardsTimeline } from "@/components/AwardsTimeline";
import { Faq } from "@/components/Faq";
import { FounderCards } from "@/components/FounderCards";
import { SnakeTimeline } from "@/components/SnakeTimeline";
import { intro } from "@/data/content";
import { getData } from "@/data/getData";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story of Rao & Sapru Films, the production house co-founded by directors Radhika Rao and Vinay Sapru.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const { awards, timeline } = await getData();
  return (
    <>
      <section className="container page-top section">
        <p className="eyebrow">Our story</p>
        <h1 className="display">About Rao &amp; Sapru Films</h1>
        <p className="lead">{intro.body}</p>
        <p>{intro.more}</p>
      </section>

      <section className="container section" aria-labelledby="founders">
        <p className="eyebrow">Founders &amp; directors</p>
        <h2 id="founders" className="h2">
          Radhika Rao &amp; Vinay Sapru
        </h2>
        <FounderCards full />
      </section>

      <section className="container section" aria-labelledby="philosophy">
        <p className="eyebrow">Philosophy</p>
        <h2 id="philosophy" className="h2">
          How we work
        </h2>
        <p className="pending">Approved creative philosophy copy needed</p>
      </section>

      {timeline.length > 0 && (
        <section className="container section" aria-labelledby="timeline">
          <h2 id="timeline" className="h2">
            Milestones
          </h2>
          <SnakeTimeline label="Milestones, in date order" items={timeline} />
        </section>
      )}

      {awards.length > 0 && (
        <section className="container section" aria-labelledby="awards">
          <h2 id="awards" className="h2">
            Awards
          </h2>
          <AwardsTimeline />
        </section>
      )}

      <section className="container section" aria-labelledby="faq">
        <p className="eyebrow">Good to know</p>
        <h2 id="faq" className="h2">
          Frequently asked questions
        </h2>
        <Faq />
      </section>
    </>
  );
}
