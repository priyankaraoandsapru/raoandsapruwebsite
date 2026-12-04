import Image from "next/image";
import Link from "next/link";
import { EnquiryButton } from "./Enquiry";
import s from "./CtaBand.module.css";

export function CtaBand({
  eyebrow = "Let's make something",
  title = "Have a story to tell?",
  body = "Feature film, music video, commercial or live event: tell us what you're planning and we'll take it from there.",
  image = "/samples/cinematographer.jpg",
}: {
  eyebrow?: string;
  title?: string;
  body?: string;
  image?: string;
}) {
  return (
    <section className={s.band} aria-labelledby="cta-band-title">
      <Image src={image} alt="" fill sizes="100vw" className={s.bg} />
      <div className={s.overlay} aria-hidden="true" />
      <div className={`container ${s.content}`}>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id="cta-band-title" className="display">
          {title}
        </h2>
        <p className="lead">{body}</p>
        <div className={s.actions}>
          <EnquiryButton>Start a Project</EnquiryButton>
          <Link href="/work" className="btn btn--ghost">
            See our work
          </Link>
        </div>
      </div>
    </section>
  );
}
