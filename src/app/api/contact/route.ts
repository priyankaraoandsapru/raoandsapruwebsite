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

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, CMS_URL, SITE_API_KEY } = process.env;
  const emailOn = !!(RESEND_API_KEY && CONTACT_TO_EMAIL && CONTACT_FROM_EMAIL);
  const leadsOn = !!(CMS_URL && SITE_API_KEY);
  if (!emailOn && !leadsOn) {
    // Never pretend a message was delivered.
    console.error("Contact form: neither email delivery nor the admin leads API is configured (see README).");
    return json({ error: "Online enquiries are not available yet. Please email or call us directly." }, 503);
  }

  // Saved to the admin panel's Leads and/or emailed; delivered if either configured channel succeeds.
  const saveLead = async () => {
    try {
      const r = await fetch(`${CMS_URL!.replace(/\/$/, "")}/api/leads`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-site-key": SITE_API_KEY! },
        body: JSON.stringify({ name: data.name, email: data.email, phone: data.phone, type: data.type, message: data.message }),
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) console.error("Contact form: saving lead failed", r.status);
      return r.ok;
    } catch (e) {
      console.error("Contact form: leads API unreachable", e);
      return false;
    }
  };
  const sendEmail = async () => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: CONTACT_TO_EMAIL!.split(",").map((s) => s.trim()),
        reply_to: data.email,
        subject: `Website enquiry: ${data.type} from ${data.name}`,
        text: [`Name: ${data.name}`, `Email: ${data.email}`, `Phone: ${data.phone || "-"}`, `Enquiry type: ${data.type}`, "", data.message].join("\n"),
      }),
    }).catch(() => null);
    if (!res?.ok) console.error("Contact form: email delivery failed", res?.status, await res?.text());
    return !!res?.ok;
  };

  const [saved, sent] = await Promise.all([leadsOn ? saveLead() : false, emailOn ? sendEmail() : false]);
  if (!saved && !sent) return json({ error: "We couldn't send your message. Please try again or email us directly." }, 502);
  return json({ ok: true }, 200);
}
