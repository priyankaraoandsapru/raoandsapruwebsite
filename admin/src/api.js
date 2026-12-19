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
  // a saved change waits for Publish: App shows the reminder
  if (method !== "GET" && path.startsWith("/admin/content/")) window.dispatchEvent(new Event("content-saved"));
  return data;
}

export const uploadImage = (file) => {
  const form = new FormData();
  form.append("file", file);
  return api("/admin/upload", { method: "POST", form });
};

/** Uploads a video as the raw request body (streamed on the server), reporting progress 0–100. */
export const uploadVideo = (file, onProgress) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE}/api/admin/upload-video`);
    xhr.setRequestHeader("x-file-name", encodeURIComponent(file.name).slice(0, 200));
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data.error || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    xhr.send(file);
  });

// Uploads are stored as /api/files/<id> and served here under the admin path; other site-relative images
// (/work/...) live on the public website.
export const imgUrl = (src, siteUrl) => (src?.startsWith("/api/") ? `${BASE}${src}` : !siteUrl || /^https?:/.test(src ?? "") ? src : `${siteUrl}${src}`);
