import assert from "node:assert/strict";
import crypto from "node:crypto";
import { test } from "node:test";
import { signedAssertion } from "../src/ga.js";

test("GA service-account JWT is RS256-signed with the analytics read-only scope", () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const cred = { client_email: "reader@example.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) };
  const [h, b, s] = signedAssertion(cred, 1000).split(".");
  const body = JSON.parse(Buffer.from(b, "base64url"));
  assert.equal(JSON.parse(Buffer.from(h, "base64url")).alg, "RS256");
  assert.equal(body.scope, "https://www.googleapis.com/auth/analytics.readonly");
  assert.equal(body.exp - body.iat, 3600);
  assert.ok(crypto.createVerify("RSA-SHA256").update(`${h}.${b}`).verify(publicKey, Buffer.from(s, "base64url")));
});
