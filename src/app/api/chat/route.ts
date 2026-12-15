import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream, type UIMessage } from "ai";
import { google } from "@ai-sdk/google";
import { site } from "@/config/site";
import { getData, type SiteData } from "@/data/getData";
import { categoryLabel } from "@/data/projects";
import { clientIp, rateLimited } from "@/lib/rateLimit";

// Google Gemini when GOOGLE_GENERATIVE_AI_API_KEY is set (the VPS); otherwise Claude through the Vercel AI Gateway.
const MODEL = process.env.GOOGLE_GENERATIVE_AI_API_KEY ? google("gemini-3.8-flash") : "anthropic/claude-haiku-5.5";
const MAX_MESSAGES = 20;
const MAX_CHARS = 12_000; // whole conversation, so one request can't run up a large bill

// Everything the assistant may say comes from the site's own data.
const system = ({ founders, awards, projects, services }: SiteData) => `You are "Rao & Sapru AI", the assistant on the website of ${site.legalName}.
${site.description}

Rules:
- Answer only about Rao & Sapru Films, RSF Music, their work, founders, services and how to work with them.
- Use only the facts below. If something isn't covered, say you don't know and suggest the enquiry form at /contact. Never invent credits, prices, dates or contact details.
- Reply in the visitor's language (English, Hindi or Hinglish). Keep answers short: 2–5 sentences or a short list.
- To start a project or book an artist, point people to /contact. Pages they can visit: /films, /music, /about, /films/cast, /films/journey, /music/love-dance-songs, /music/classics (pop songs, ghazals, remixes, bhajans), /music/devotional-songs, /music/punjabi-shabad-gurbani, /music/journey, /artists (actors, actresses, singers, superstars), /commercials, /work/<project>.

Founders:
${founders.map((f) => `- ${f.name}, ${f.role}: ${f.bio}`).join("\n")}

Services:
${services.map((s) => `- ${s.title}: ${s.detail}`).join("\n")}

Awards:
${awards.map((a) => `- ${a.award}, ${a.body} ${a.year} (${a.work})`).join("\n")}

Work (title · category · year · summary · page):
${projects.map((p) => `- ${p.title} · ${categoryLabel(p.category)} · ${p.year ?? "year n/a"} · ${p.logline} · /work/${p.slug}`).join("\n")}`;

const json = (body: object, status: number) => Response.json(body, { status });

export async function POST(request: Request) {
  if (rateLimited(`chat:${clientIp(request)}`, 30, 10 * 60 * 1000)) return json({ error: "Too many messages. Please try again in a few minutes." }, 429);

  let messages: UIMessage[];
  try {
    ({ messages } = await request.json());
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (!Array.isArray(messages) || !messages.length) return json({ error: "Invalid request." }, 400);
  if (messages.length > MAX_MESSAGES || JSON.stringify(messages).length > MAX_CHARS) {
    return json({ error: "That conversation is too long. Please start a new chat." }, 413);
  }
  // Needs a Gemini key, an AI Gateway key, or Vercel (whose gateway authenticates with the per-request OIDC token).
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && !process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL) return json({ error: "Chat is not set up yet." }, 503);
  // only plain user/assistant text reaches the model: no client-supplied system prompts or tool parts
  const clean = messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({ ...m, parts: (m.parts ?? []).filter((p) => p.type === "text") }));

  const result = streamText({
    model: MODEL,
    system: system(await getData()),
    messages: await convertToModelMessages(clean),
    maxOutputTokens: 600,
  });
  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
}
