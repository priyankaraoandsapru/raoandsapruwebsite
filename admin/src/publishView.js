const time = (iso) => new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

// Turns the server's publish files (see deploy/publish-watcher.sh) into what the admin sees next to the button.
// busy = still in progress, so keep checking.
export function publishView(s, now = Date.now()) {
  if (!s?.tracked) return null;
  if (s.building) return { busy: true, text: "Building the website… it goes live in about 3 minutes." };
  if (s.waitingSince) {
    return now - Date.parse(s.waitingSince) > 2 * 60 * 1000
      ? { error: "The website server hasn't started this publish. The publish watcher (cron job) isn't running on the VPS: see docs/DEPLOY-HOSTINGER.md, “Publish button”." }
      : { busy: true, text: "Publish requested. Waiting for the website server to start the rebuild…" };
  }
  if (s.last?.state === "published") return { ok: `Website updated ${time(s.last.at)}.` };
  if (s.last?.state === "failed")
    return { error: `The last publish failed (${time(s.last.at)}). The website still shows the previous version. Details: /var/log/rsf-publish.log on the server.` };
  return null;
}

// Instant publish: opens each website page once so it's rebuilt with the new content, a few at a time,
// calling onProgress(done, total) after each. Returns how many pages didn't load.
export async function warmPages(siteUrl, paths, onProgress, fetchPage = (url) => fetch(url, { cache: "no-store", credentials: "omit" }), concurrency = 4) {
  let next = 0;
  let done = 0;
  let failed = 0;
  const worker = async () => {
    while (next < paths.length) {
      const url = siteUrl.replace(/\/$/, "") + paths[next++];
      const ok = await fetchPage(url).then((r) => r.ok, () => false);
      if (!ok) failed++;
      onProgress(++done, paths.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, paths.length) }, worker));
  return failed;
}
