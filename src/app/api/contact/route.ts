import { validateEnquiry } from "@/lib/enquiry";
import { clientIp, rateLimited } from "@/lib/rateLimit";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

const json = (body: object, status: number) => Response.json(body, { status });

export async function POST(request: Request) {
  if (rateLimited(`contact:${clientIp(request)}`, MAX_PER_WINDOW, WINDOW_MS)) return json({ error: "Too many requests. Please try again later." }, 429);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  // Spam traps: hidden honeypot field filled, or form submitted faster than a human could.
  const startedAt = Number(body.startedAt);
  if (body.website || !startedAt || Date.now() - startedAt < 3000) {
    return json({ ok: true }, 200); // look successful so bots don't adapt
  }

  const { data, errors } = validateEnquiry(body);
  if (!data) return json({ error: "Please correct the highlighted fields.", errors }, 422);

  // Every enquiry goes to the admin panel's Leads, nowhere else.
  const { CMS_URL, SITE_API_KEY } = process.env;
  if (!CMS_URL || !SITE_API_KEY) {
    // Never pretend a message was delivered.
    console.error("Contact form: CMS_URL and SITE_API_KEY must be set to save enquiries (see README).");
    return json({ error: "Sorry, we couldn't send your message right now. Please try again in a little while." }, 503);
  }

  try {
    const r = await fetch(`${CMS_URL.replace(/\/$/, "")}/api/leads`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-site-key": SITE_API_KEY },
      body: JSON.stringify({ name: data.name, email: data.email, phone: data.phone, type: data.type, message: data.message }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) {
      console.error("Contact form: saving lead failed", r.status);
      return json({ error: "Sorry, we couldn't send your message right now. Please try again in a little while." }, 502);
    }
  } catch (e) {
    console.error("Contact form: leads API unreachable", e);
    return json({ error: "Sorry, we couldn't send your message right now. Please try again in a little while." }, 502);
  }
  return json({ ok: true }, 200);
}
