import assert from "node:assert/strict";
import { test } from "node:test";
import { validateEnquiry } from "./enquiry.ts";

const ok = {
  name: "Asha",
  email: "asha@example.com",
  phone: "+91 98200 00000",
  type: "Music video",
  message: "We are planning a music video shoot in Mumbai next spring.",
  consent: true,
};

test("accepts a valid enquiry", () => {
  const r = validateEnquiry(ok);
  assert.deepEqual(r.errors, {});
  assert.equal(r.data?.name, "Asha");
});

test("rejects bad fields", () => {
  const r = validateEnquiry({ ...ok, email: "nope", type: "Hack", message: "short", consent: false, phone: "abc" });
  assert.equal(r.data, undefined);
  assert.deepEqual(Object.keys(r.errors).sort(), ["consent", "email", "message", "phone", "type"]);
});

test("survives junk input", () => {
  assert.ok(validateEnquiry(null).errors.name);
  assert.ok(validateEnquiry({ name: 5 }).errors.name);
});
