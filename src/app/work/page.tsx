import type { Metadata } from "next";
import { Suspense } from "react";
import { MarqueeGrid } from "@/components/MarqueeGrid";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Feature films, music videos, feature-film songs, TV commercials, corporate films, live events and promo videos by Rao & Sapru Films.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <div className="container page-top section">
      <p className="eyebrow">Portfolio</p>
      <h1 className="display">Our Work</h1>
      <p className="lead">Films, songs, commercials and live productions.</p>
      <hr className="rule" />
      {/* fallback = full portfolio in the static HTML, so crawlers see every project before the filter hydrates */}
      <Suspense fallback={<MarqueeGrid projects={projects} headingLevel="h2" />}>
        <PortfolioGrid />
      </Suspense>
    </div>
  );
}
