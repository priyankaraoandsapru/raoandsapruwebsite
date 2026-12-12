import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { ChakraProvider } from "@/components/ChakraProvider";
import { EnquiryDialog } from "@/components/Enquiry";
import { ChatWidget } from "@/components/ChatWidget";
import { FloatingCta } from "@/components/FloatingCta";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { MetaPixel } from "@/components/MetaPixel";
import { ReelCursor } from "@/components/ReelCursor";
import { SocialDock } from "@/components/SocialDock";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Splash } from "@/components/Splash";
import { site, socials } from "@/config/site";
import { awards, founders, services } from "@/data/content";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
});
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Film, Music Video & Ad Film Production`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_IN",
    url: "/",
    // default share picture; detail pages override it with their own key art
    images: [{ url: "/work/posters-collage.webp", width: 1000, height: 772, alt: "Posters of films and songs directed by Radhika Rao & Vinay Sapru" }],
  },
  twitter: { card: "summary_large_image", images: ["/work/posters-collage.webp"] },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

// Only facts stated on the existing public site. Rich entity data helps search and AI answer engines (GEO).
const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "Corporation"],
      "@id": `${site.url}/#org`,
      name: site.legalName,
      alternateName: [site.name, "Rao and Sapru Films", "RSF Music"],
      url: site.url,
      logo: new URL(site.logo.src, site.url).toString(),
      description: site.description,
      slogan: "Making chart-topping videos since 1990",
      areaServed: "IN",
      knowsAbout: services.map((s) => s.title),
      sameAs: socials.filter((s) => s.label !== "IMDb").map((s) => s.href),
      award: awards.map((a) => `${a.award}, ${a.body} ${a.year} (${a.work})`),
      founder: founders.map((f) => ({
        "@type": "Person",
        name: f.name,
        jobTitle: f.role,
        description: f.bio,
        image: new URL(f.portrait.src, site.url).toString(),
        sameAs: [f.imdb],
      })),
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      inLanguage: "en-IN",
      publisher: { "@id": `${site.url}/#org` },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`dark ${cormorant.variable} ${manrope.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ChakraProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <FloatingCta />
          <SocialDock />
          <ChatWidget />
          <EnquiryDialog />
        </ChakraProvider>
        <Splash />
        <SmoothScroll />
        <ReelCursor />
        <JsonLd data={orgJsonLd} />
      </body>
      {/* Google Analytics 4: only when a measurement ID is set at build time (NEXT_PUBLIC_GA_ID) */}
      {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
      {/* Meta Pixel: only when a pixel ID is set at build time (NEXT_PUBLIC_META_PIXEL_ID) */}
      {process.env.NEXT_PUBLIC_META_PIXEL_ID && <MetaPixel id={process.env.NEXT_PUBLIC_META_PIXEL_ID} />}
    </html>
  );
}
