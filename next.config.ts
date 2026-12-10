import type { NextConfig } from "next";

// Legacy raoandsapru.com URLs → new routes (see docs/SEO_REDIRECTS.md for the full map and open items).
const legacy: [string, string][] = [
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
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: { formats: ["image/avif", "image/webp"], qualities: [75],
    // YouTube poster frames for the home page release video
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
  async redirects() {
    return legacy.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default nextConfig;
