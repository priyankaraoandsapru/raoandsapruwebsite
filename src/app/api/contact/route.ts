import { validateEnquiry } from "@/lib/enquiry";

// shortcut: in-memory per-instance rate limit, swap for a shared store (Upstash/Redis) on multi-instance or serverless hosting
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const json = (body: object, status: number) => Response.json(body, { status });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return json({ error: "Too many requests. Please try again later." }, 429);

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

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    // Never pretend a message was delivered.
    console.error("Contact form: email delivery is not configured (see README).");
    return json({ error: "Online enquiries are not available yet. Please email or call us directly." }, 503);
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL.split(",").map((s) => s.trim()),
      reply_to: data.email,
      subject: `Website enquiry: ${data.type} from ${data.name}`,
      text: [
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone || "-"}`,
        `Enquiry type: ${data.type}`,
        "",
        data.message,
      ].join("\n"),
    }),
  });

  if (!res.ok) {
    console.error("Contact form: delivery failed", res.status, await res.text());
    return json({ error: "We couldn't send your message. Please try again or email us directly." }, 502);
  }
  return json({ ok: true }, 200);
}
