import type { Metadata } from "next";
import Image from "next/image";
import { EnquiryButton } from "@/components/Enquiry";
import { PageHead, SectionHead } from "@/components/Headings";
import { MarqueeGrid } from "@/components/MarqueeGrid";
import { Reveal } from "@/components/Reveal";
import { TextZoom } from "@/components/TextZoom";
import { Tilt } from "@/components/Tilt";
import { getData } from "@/data/getData";
import s from "@/components/Division.module.css";

export const metadata: Metadata = {
  title: "Commercials",
  description: "TV commercials, ad films, corporate & promo films by Rao & Sapru Films, directed by Radhika Rao & Vinay Sapru.",
  alternates: { canonical: "/commercials" },
};

export default async function CommercialsPage() {
  const { projects, services, filmsTexts: t } = await getData();
  const offers = services.filter((sv) => sv.id === "commercials" || sv.id === "corporate");
  const work = projects.filter((p) => p.category === "commercials" || p.category === "corporate");

  return (
    <>
      <section className="container page-top section">
        <PageHead sub={t.commercialsSubtitle} title={t.commercialsTitle} text={t.commercialsText} />
        <hr className="rule" />

        <ol className={s.films}>
          {offers.map((sv) => (
            <li key={sv.id} className={s.film}>
              <Reveal>
                <Tilt max={5}>
                  <span className={s.poster}>
                    <Image src={sv.image.src} alt="" fill sizes="(min-width: 900px) 45vw, 92vw" />
                  </span>
                </Tilt>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="h2">{sv.title}</h2>
                <p className="lead prose">{sv.detail}</p>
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
        <SectionHead id="reel-title" title={t.reelTitle} />
        {work.length ? <MarqueeGrid projects={work} /> : <p className="pending">Approved commercials & ad films needed</p>}
      </section>

      {/* Dark → ivory: fly through the "I" of BRIEF. */}
      <TextZoom words={t.commercialsZoom} color="#f5f1e9" />
      <section className="section section--ivory" style={{ textAlign: "center" }}>
        <div className="container">
          <SectionHead id="brand-title" sub={t.brandSubtitle} title={t.brandTitle} />
          <EnquiryButton />
        </div>
      </section>
    </>
  );
}
