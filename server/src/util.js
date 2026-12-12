import crypto from "node:crypto";

/** Constant-time comparison of two secrets (hashing first makes lengths equal). */
export function sameSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const h = (s) => crypto.createHash("sha256").update(s).digest();
  return crypto.timingSafeEqual(h(a), h(b));
}

export const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const isEmail = (v) => typeof v === "string" && v.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// Known crawlers first (search engines, AI crawlers, social previews), then a generic catch-all.
const BOTS = [
  ["Googlebot", /googlebot|google-inspectiontool|googleother|adsbot-google/i],
  ["Bingbot", /bingbot|bingpreview|msnbot/i],
  ["GPTBot (OpenAI)", /gptbot|chatgpt-user|oai-searchbot/i],
  ["ClaudeBot (Anthropic)", /claudebot|claude-user|claude-searchbot|anthropic-ai/i],
  ["PerplexityBot", /perplexitybot|perplexity-user/i],
  ["Google-Extended / Gemini", /google-extended|gemini/i],
  ["Applebot", /applebot/i],
  ["DuckDuckBot", /duckduckbot/i],
  ["YandexBot", /yandex/i],
  ["Baiduspider", /baiduspider/i],
  ["Meta / Facebook", /facebookexternalhit|meta-externalagent|facebookbot/i],
  ["Twitter / X", /twitterbot/i],
  ["LinkedInBot", /linkedinbot/i],
  ["WhatsApp", /whatsapp/i],
  ["CCBot (Common Crawl)", /ccbot/i],
  ["Bytespider (ByteDance)", /bytespider/i],
  ["SEO tools", /ahrefsbot|semrushbot|mj12bot|dotbot|screaming frog/i],
];
/** Crawler name for a user agent, or null for a person's browser. */
export function botName(ua = "") {
  if (!ua) return "Unknown bot";
  for (const [name, re] of BOTS) if (re.test(ua)) return name;
  return /bot|crawl|spider|slurp|fetch|preview|headless|python-requests|curl|wget/i.test(ua) ? "Other bots" : null;
}
