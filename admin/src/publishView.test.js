// node --test admin/src/publishView.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { publishView, warmPages } from "./publishView.js";

const now = Date.parse("2026-12-14T10:00:00Z");
test("not tracked (Vercel): nothing", () => assert.equal(publishView({ tracked: false }, now), null));
test("building", () => assert.ok(publishView({ tracked: true, building: true }, now).busy));
test("just requested: waiting", () => assert.ok(publishView({ tracked: true, waitingSince: "2026-12-14T09:59:30Z" }, now).busy));
test("not picked up after 2 min: watcher not running", () =>
  assert.match(publishView({ tracked: true, waitingSince: "2026-12-14T09:57:00Z" }, now).error, /watcher/));
test("published", () => assert.ok(publishView({ tracked: true, last: { state: "published", at: "2026-12-14T09:50:00Z" } }, now).ok));
test("failed", () => assert.match(publishView({ tracked: true, last: { state: "failed", at: "2026-12-14T09:50:00Z" } }, now).error, /failed/));

test("warmPages: every page once, progress to 100%, failures counted", async () => {
  const seen = [];
  const progress = [];
  const failed = await warmPages("https://x.test/", ["/", "/a", "/b", "/c", "/d"], (d, t) => progress.push([d, t]), async (url) => {
    seen.push(url);
    return { ok: !url.endsWith("/c") };
  });
  assert.deepEqual(seen.sort(), ["https://x.test/", "https://x.test/a", "https://x.test/b", "https://x.test/c", "https://x.test/d"]);
  assert.deepEqual(progress.at(-1), [5, 5]);
  assert.equal(progress.length, 5);
  assert.equal(failed, 1);
});
test("warmPages: no pages", async () => assert.equal(await warmPages("https://x.test", [], () => {}), 0));
