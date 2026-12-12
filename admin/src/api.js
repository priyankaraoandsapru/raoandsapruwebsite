export const BASE = "/data-admin";

// Small fetch wrapper: JSON in/out, cookie session, errors as thrown Error(message) with .errors (field messages).
export async function api(path, { method = "GET", body, form } = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    credentials: "same-origin",
    headers: form ? undefined : body ? { "content-type": "application/json" } : undefined,
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = data.errors;
    throw err;
  }
  return data;
}

export const uploadImage = (file) => {
  const form = new FormData();
  form.append("file", file);
  return api("/admin/upload", { method: "POST", form });
};

// Uploads are stored as /api/files/<id> and served here under the admin path; other site-relative images
// (/work/...) live on the public website.
export const imgUrl = (src, siteUrl) => (src?.startsWith("/api/") ? `${BASE}${src}` : !siteUrl || /^https?:/.test(src ?? "") ? src : `${siteUrl}${src}`);
