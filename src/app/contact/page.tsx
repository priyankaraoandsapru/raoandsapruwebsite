import type { Metadata } from "next";
import { ContactPanel } from "@/components/ContactPanel";
import { getData } from "@/data/getData";
import s from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a project with Rao & Sapru Films: production, music video, commercial, talent and general enquiries.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { contact } = await getData();
  return (
    <div className="container page-top section">
      <p className="eyebrow">Contact</p>
      <h1 className="display">Start a Project</h1>
      <p className="lead">Tell us about your film, song, campaign or event.</p>
      <hr className="rule" />

      <ContactPanel />

      {contact.mapEmbed && (
        <section className={s.map} aria-labelledby="map-title">
          <h2 id="map-title" className="h2">
            Find Us
          </h2>
          <a className="text-link" href={contact.mapUrl} target="_blank" rel="noopener noreferrer">
            {contact.address}
            <span className="sr-only"> (opens Google Maps in a new tab)</span>
          </a>
          <div className={s.frame}>
            <iframe src={contact.mapEmbed} title={`Map: ${contact.address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
        </section>
      )}
    </div>
  );
}
