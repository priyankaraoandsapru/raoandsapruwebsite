import type { Metadata } from "next";
import Image from "next/image";
import { EnquiryButton } from "@/components/Enquiry";
import { MarqueeGrid } from "@/components/MarqueeGrid";
import { Reveal } from "@/components/Reveal";
import { TextZoom } from "@/components/TextZoom";
import { Tilt } from "@/components/Tilt";
import { services } from "@/data/content";
import { getData } from "@/data/getData";
import s from "@/components/Division.module.css";

export const metadata: Metadata = {
  title: "Commercials",
  description: "TV commercials, ad films, corporate and promo films by Rao & Sapru Films, directed by Radhika Rao & Vinay Sapru.",
  alternates: { canonical: "/commercials" },
};

export default async function CommercialsPage() {
  const { projects } = await getData();
  const offers = services.filter((sv) => sv.id === "commercials" || sv.id === "corporate");
  const work = projects.filter((p) => p.category === "commercials" || p.category === "corporate");

  return (
    <>
      <section className="container page-top section">
        <p className="eyebrow">For brands</p>
        <h1 className="display">Commercials</h1>
        <p className="lead">TV commercials, ad films and corporate films with the craft of cinema and the clarity a brand needs.</p>
        <hr className="rule" />

        <ol className={s.films}>
          {offers.map((sv) => (
            <li key={sv.id} className={s.film}>
              <Reveal>
                <Tilt max={5}>
                  <span className={s.poster}>
                    <Image src={sv.image} alt="" fill sizes="(min-width: 900px) 45vw, 92vw" />
                  </span>
                </Tilt>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="h2">{sv.title}</h2>
                <p className="lead">{sv.detail}</p>
                <dl className={s.credits}>
                  {sv.deliverables.map((d, i) => (
                    <div key={d} style={{ display: "contents" }}>
                      <dt>{String(i + 1).padStart(2, "0")}</dt>
                      <dd>{d}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="container section" aria-labelledby="reel-title">
        <h2 id="reel-title" className="h2">
          Commercial work
        </h2>
        {work.length ? <MarqueeGrid projects={work} /> : <p className="pending">Approved commercials and ad films needed</p>}
      </section>

      {/* Dark → ivory: fly through the "I" of BRIEF. */}
      <TextZoom lines={["Br[i]ef", "To", "Screen"]} color="#f5f1e9" />
      <section className="section section--ivory" style={{ textAlign: "center" }}>
        <div className="container">
          <p className="eyebrow">Start a campaign</p>
          <h2 className="h2">Tell us about your brand</h2>
          <EnquiryButton />
        </div>
      </section>
    </>
  );
}
