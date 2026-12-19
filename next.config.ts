import type { NextConfig } from "next";

// Legacy raoandsapru.com URLs → new routes (see docs/SEO_REDIRECTS.md for the full map and open items).
const legacy: [string, string][] = [
  // love and dance songs share one page
  ["/music/love-songs", "/music/love-dance-songs"],
  ["/music/dance-songs", "/music/love-dance-songs"],
  // Talents became Artists; the lyric writer and composer pages were removed
  ["/talents/lyricists/:path*", "/artists"],
  ["/talents/composers/:path*", "/artists"],
  ["/artists/lyricists/:path*", "/artists"],
  ["/artists/composers/:path*", "/artists"],
  // the Superstars section was removed
  ["/artists/superstars/:path*", "/artists"],
  ["/talents/:path*", "/artists/:path*"],
  ["/divisions/talent", "/divisions/artists"],
  ["/bio", "/about"],
  ["/about-3", "/about"],
  ["/team-3-1", "/work?category=feature-films"],
  ["/team-3", "/work?category=music-videos"],
  ["/about-3-1", "/work?category=live-events"],
  ["/projects-6", "/work?category=promo"],
  ["/s-projects-side-by-side", "/journey"],
  ["/s-projects-side-by-side-2", "/talent"],
  ["/projects-7", "/work"],
  ["/blog", "/journey"],
  ["/post/:slug", "/journey"],
  ["/p-r-i-v-a-c-y-p-o-l-i-c-y", "/privacy"],
  // talent pages moved under RSF Talents
  ["/talent", "/talents"],
  ["/films/talent", "/talents/actors"],
  ["/films/talent/:slug", "/talents/actors/:slug"],
  ["/music/talent", "/talents/singers"],
  ["/music/talent/:slug", "/talents/singers/:slug"],
];

const cmsPublic = (process.env.CMS_PUBLIC_URL || process.env.CMS_URL)?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "standalone", // self-contained Node server for the VPS (deploy/web.Dockerfile)
  cacheComponents: true,
  partialPrefetching: true,
  images: { formats: ["image/avif", "image/webp"], qualities: [75],
    // YouTube poster frames for the home page release video
    remotePatterns: [
      new URL("https://i.ytimg.com/vi/**"),
      // images uploaded in the admin panel, served by the API
      ...(cmsPublic ? [new URL(`${cmsPublic}/api/files/**`)] : []),
    ],
  },
  // raoandsapru.com/data-admin → the admin panel on the API server (same origin for its login cookie)
  async rewrites() {
    const cms = process.env.CMS_URL?.replace(/\/$/, "");
    return cms
      ? [
          { source: "/data-admin", destination: `${cms}/data-admin` },
          { source: "/data-admin/:path*", destination: `${cms}/data-admin/:path*` },
        ]
      : [];
  },
  async redirects() {
    return legacy.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default nextConfig;
