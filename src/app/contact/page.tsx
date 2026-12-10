import type { Metadata } from "next";
import { ContactPanel } from "@/components/ContactPanel";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a project with Rao & Sapru Films: production, music video, commercial, talent and general enquiries.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container page-top section">
      <p className="eyebrow">Contact</p>
      <h1 className="display">Start a Project</h1>
      <p className="lead">Tell us about your film, song, campaign or event.</p>
      <hr className="rule" />

      <ContactPanel />
    </div>
  );
}
