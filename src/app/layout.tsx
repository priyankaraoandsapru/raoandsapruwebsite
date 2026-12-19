import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { Suspense } from "react";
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
import { divisionNav, site } from "@/config/site";
import { getData, type SiteData } from "@/data/getData";
import { classicGroups, classicUrl } from "@/data/projects";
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
    images: [{ url: "/work/posters-collage.webp", width: 1000, height: 772, alt: "Posters of films & songs directed by Radhika Rao & Vinay Sapru" }],
  },
  twitter: { card: "summary_large_image", images: ["/work/posters-collage.webp"] },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

// Only facts stated on the existing public site. Rich entity data helps search and AI answer engines (GEO).
const orgJsonLd = ({ socials, awards, founders, services }: SiteData) => ({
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
});

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const data = await getData();
  return (
    <html lang="en" className={`dark ${cormorant.variable} ${manrope.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ChakraProvider>
          {/* Suspense around everything that reads the URL: pages added after the build (a new singer, division…) are
              rendered from a shell where the URL isn't known yet, & Publish rebuilds those shells */}
          <Suspense>
            <Header
              divisionLinks={data.divisions.map((d) => ({ href: `/divisions/${d.slug}`, label: d.title }))}
              musicNav={divisionNav.music.flatMap((i) =>
                i.href !== "/music/classics"
                  ? [i]
                  : [
                      { href: i.href, label: data.musicTexts.classicsTitle || i.label, children: classicGroups(data.classics, data.musicTexts).map((g) => ({ href: `/music/classics#${g.id}`, label: g.title })) },
                      { href: "/music/classics/ghazals", label: data.musicTexts.ghazalsTitle || "Ghazals", children: data.classics.filter((c) => c.kind === "ghazal").map((c) => ({ href: classicUrl(c), label: c.title })) },
                    ],
              )}
              artistsNav={[
                ...divisionNav.talents,
                // sections of the RSF Artists page, hidden with their list
                ...[
                  { href: "/artists#star-cast", label: data.artistsTexts.starCastTitle, rows: data.artistsTexts.starCast },
                  { href: "/artists#introduced-artists", label: data.artistsTexts.introducedTitle, rows: data.artistsTexts.introduced },
                  { href: "/artists#introduced-singers", label: data.artistsTexts.introducedSingersTitle, rows: data.artistsTexts.introducedSingers },
                ].flatMap(({ href, label, rows }) => (label && rows?.length ? [{ href, label }] : [])),
              ]}
            />
          </Suspense>
          <main id="main">{children}</main>
          <Footer />
          <Suspense>
            <FloatingCta />
          </Suspense>
          <SocialDock socials={data.socials} imdb={data.founders[0]?.imdb} />
          <ChatWidget />
          <Suspense>
            <EnquiryDialog email={data.contact.email} />
          </Suspense>
        </ChakraProvider>
        <Splash />
        <Suspense>
          <SmoothScroll />
        </Suspense>
        <ReelCursor />
        <JsonLd data={orgJsonLd(data)} />
        {/* Google AdSense (publisher ca-pub-3907321037521152); public/ads.txt names the same account.
            A plain async <script> (React hoists it into <head>) so AdSense's verifier sees it in the HTML; next/script injected it only after load. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3907321037521152"
          crossOrigin="anonymous"
        />
      </body>
      {/* Google Analytics 4: only when a measurement ID is set at build time (NEXT_PUBLIC_GA_ID) */}
      {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
      {/* Meta Pixel: only when a pixel ID is set at build time (NEXT_PUBLIC_META_PIXEL_ID) */}
      {process.env.NEXT_PUBLIC_META_PIXEL_ID && (
        <Suspense>
          <MetaPixel id={process.env.NEXT_PUBLIC_META_PIXEL_ID} />
        </Suspense>
      )}
    </html>
  );
}
