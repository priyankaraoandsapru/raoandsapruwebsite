import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import sitemap from "@/app/sitemap";
import { site } from "@/config/site";

const sameKey = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// The admin's Publish button (via the API server): drop the cached admin content so every page shows the latest,
// and list the pages so the admin can open each one once (they're rebuilt then, with a progress bar).
export async function POST(request: Request) {
  const key = process.env.SITE_API_KEY;
  if (!key) return Response.json({ error: "Publishing isn't set up (SITE_API_KEY is missing on the website)." }, { status: 503 });
  if (!sameKey(request.headers.get("x-site-key") ?? "", key)) return Response.json({ error: "Forbidden." }, { status: 403 });
  revalidateTag("cms", { expire: 0 });
  // the sitemap reads the content again, so the page list includes what was just added
  const paths = (await sitemap()).map((e) => e.url.replace(site.url, "") || "/");
  return Response.json({ ok: true, paths });
}
