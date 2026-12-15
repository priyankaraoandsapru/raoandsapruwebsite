// Reads Google Analytics 4 numbers (GA4 Data API) so the admin Dashboard shows exactly what GA4 shows.
// Needs GA_PROPERTY_ID (the numeric property ID, not G-…) and GA_CREDENTIALS (JSON, base64-encoded): either a
// service-account key whose email has Viewer access to the property, or a Google user login
// ("authorized_user", as written by `gcloud auth application-default login`) of someone who can see the property.
import crypto from "node:crypto";

let cached = null; // { token, exp }

function credentials() {
  const raw = process.env.GA_CREDENTIALS;
  if (!raw || !process.env.GA_PROPERTY_ID) return null;
  try {
    const json = JSON.parse(raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8"));
    if (json.type === "authorized_user") return json.client_id && json.client_secret && json.refresh_token ? json : null;
    return json.client_email && json.private_key ? json : null;
  } catch {
    return null;
  }
}
export const gaConfigured = () => !!credentials();

const b64url = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");

/** Service-account JWT (RS256) exchanged for a short-lived access token; cached until shortly before expiry. */
export function signedAssertion(cred, now = Math.floor(Date.now() / 1000)) {
  const head = b64url({ alg: "RS256", typ: "JWT" });
  const body = b64url({ iss: cred.client_email, scope: "https://www.googleapis.com/auth/analytics.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const sig = crypto.createSign("RSA-SHA256").update(`${head}.${body}`).sign(cred.private_key).toString("base64url");
  return `${head}.${body}.${sig}`;
}

async function token(cred) {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(
      cred.type === "authorized_user"
        ? { grant_type: "refresh_token", client_id: cred.client_id, client_secret: cred.client_secret, refresh_token: cred.refresh_token }
        : { grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signedAssertion(cred) },
    ),
    signal: AbortSignal.timeout(10000),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google sign-in failed: ${j.error_description || j.error || r.status}`);
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return cached.token;
}

async function report(cred, body) {
  const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${process.env.GA_PROPERTY_ID}:runReport`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${await token(cred)}`,
      "content-type": "application/json",
      ...(cred.quota_project_id ? { "x-goog-user-project": cred.quota_project_id } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google Analytics: ${j.error?.message || r.status}`);
  return (j.rows ?? []).map((row) => [...(row.dimensionValues ?? []).map((d) => d.value), ...(row.metricValues ?? []).map((m) => Number(m.value))]);
}

/** GA4 totals, daily series and top lists for the last `days` days (same date range as GA4's own reports). */
export async function gaSummary(days) {
  const cred = credentials();
  if (!cred) return null;
  const dateRanges = [{ startDate: days === 1 ? "today" : `${days - 1}daysAgo`, endDate: "today" }];
  const top = (dimension, metric, limit = 10) => report(cred, { dateRanges, dimensions: [{ name: dimension }], metrics: [{ name: metric }], orderBys: [{ metric: { metricName: metric }, desc: true }], limit });
  const [totals, byDay, pages, sources, countries] = await Promise.all([
    report(cred, { dateRanges, metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }, { name: "sessions" }] }),
    report(cred, { dateRanges, dimensions: [{ name: "date" }], metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }], orderBys: [{ dimension: { dimensionName: "date" } }] }),
    top("pagePath", "screenPageViews", 15),
    top("sessionSource", "sessions"),
    top("country", "activeUsers"),
  ]);
  const [views = 0, users = 0, sessions = 0] = totals[0] ?? [];
  const pairs = (rows) => rows.map(([name, n]) => ({ name, n }));
  return {
    views,
    users,
    sessions,
    byDay: byDay.map(([d, v, u]) => ({ day: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`, views: v, users: u })),
    pages: pairs(pages),
    sources: pairs(sources),
    countries: pairs(countries),
  };
}
