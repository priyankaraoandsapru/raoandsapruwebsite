import Link from "next/link";
import { EnquiryButton } from "@/components/Enquiry";
import { site } from "@/config/site";
import { hero } from "@/data/content";
import { HeroMedia } from "./HeroMedia";
import s from "./Hero.module.css";

export function Hero() {
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.media}>
        <HeroMedia />
      </div>
      <div className={s.overlay} aria-hidden="true" />
      <div className={`container ${s.content}`}>
        <p className="eyebrow">Rao &amp; Sapru Films</p>
        <h1 id="hero-title" className={`display ${s.title}`}>
          {hero.headline}
        </h1>
        <p className="lead">{hero.sub}</p>
        <div className={s.actions}>
          <Link href="/work" className="btn btn--gold">
            Explore Our Work
          </Link>
          <EnquiryButton className="btn btn--ghost" />
        </div>
      </div>
      {!site.showreel.mp4 && !site.showreel.webm && (
        <span className={s.showreelNote}>
          <span className="pending">Showreel pending</span>
        </span>
      )}
    </section>
  );
}
