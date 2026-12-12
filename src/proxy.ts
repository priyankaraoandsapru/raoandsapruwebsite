import type { NextFetchEvent, NextRequest } from "next/server";

// Records every page request (people and crawlers alike) in the admin analytics.
// Runs after the response is sent (waitUntil), so it never slows a page down; does nothing until configured.
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const url = process.env.CMS_URL;
  const key = process.env.SITE_API_KEY;
  if (!url || !key) return;
  const h = request.headers;
  event.waitUntil(
    fetch(`${url.replace(/\/$/, "")}/api/track`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-site-key": key },
      body: JSON.stringify({
        path: request.nextUrl.pathname,
        ua: h.get("user-agent") ?? "",
        ip: h.get("x-forwarded-for")?.split(",")[0].trim() ?? "",
        referrer: h.get("referer") ?? "",
        country: h.get("x-vercel-ip-country") ?? "",
      }),
    }).catch(() => {}),
  );
}

export const config = {
  // pages only: no API routes, Next.js assets, the admin panel or files with an extension; skip link prefetches
  matcher: [
    {
      source: "/((?!api|_next|data-admin|.*\\..*).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
