// node --test admin/src/publishView.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { publishView } from "./publishView.js";

const now = Date.parse("2026-12-14T10:00:00Z");
test("not tracked (Vercel): nothing", () => assert.equal(publishView({ tracked: false }, now), null));
test("building", () => assert.ok(publishView({ tracked: true, building: true }, now).busy));
test("just requested: waiting", () => assert.ok(publishView({ tracked: true, waitingSince: "2026-12-14T09:59:30Z" }, now).busy));
test("not picked up after 2 min: watcher not running", () =>
  assert.match(publishView({ tracked: true, waitingSince: "2026-12-14T09:57:00Z" }, now).error, /watcher/));
test("published", () => assert.ok(publishView({ tracked: true, last: { state: "published", at: "2026-12-14T09:50:00Z" } }, now).ok));
test("failed", () => assert.match(publishView({ tracked: true, last: { state: "failed", at: "2026-12-14T09:50:00Z" } }, now).error, /failed/));
