import type { Metadata } from "next";
import { LinksManager } from "./LinksManager";

export const metadata: Metadata = {
  title: "Website Links",
  robots: { index: false, follow: false },
};

// The website owner's own page (separate login from the admin panel): the footer's "Designed by" credit,
// the admin access key and this login's password.
export default function WebsiteLinksPage() {
  return (
    <div className="container page-top section" style={{ maxWidth: 640 }}>
      <p className="eyebrow">Website Owner</p>
      <h1 className="h2">Website Links</h1>
      <LinksManager />
    </div>
  );
}
