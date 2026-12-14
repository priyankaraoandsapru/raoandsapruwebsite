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
