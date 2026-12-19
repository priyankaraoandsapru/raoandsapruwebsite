import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { clean, contentTypes } from "../src/contentTypes.js";
import { botName, sameSecret } from "../src/util.js";

test("projects: required fields, slug format, YouTube id, unknown keys dropped", () => {
  const { data, errors } = clean("projects", {
    title: " Vaaste ", slug: "Bad Slug", category: "music-videos", logline: "Hit song", year: "2019",
    trailer: "https://youtu.be/BBAyRBTfsOU?si=x", hacker: "<script>", featured: "true",
    credits: [{ role: "Cast", name: "Dhvani" }, { role: "", name: "x" }],
  });
  assert.equal(data.title, "Vaaste");
  assert.equal(data.year, 2019);
  assert.equal(data.trailer, "BBAyRBTfsOU");
  assert.equal(data.featured, true);
  assert.equal(data.hacker, undefined);
  assert.match(errors.slug, /lower-case/);
  assert.match(errors.credits, /Row 2/);
  assert.equal(clean("projects", { title: "x" }).errors.category, "Required.");
});

test("images: only our uploads or site paths, never external hosts", () => {
  const ok = clean("team", { name: "A", role: "B", summary: "C", portrait: { src: "/api/files/0123456789abcdef01234567", width: 10, height: 20 } });
  assert.equal(ok.data.portrait.width, 10);
  const bad = clean("team", { name: "A", role: "B", summary: "C", portrait: { src: "https://evil.example/x.png" } });
  assert.equal(bad.errors.portrait, "Required.");
});

test("urls must be http(s)", () => {
  assert.match(clean("socials", { label: "Other", href: "javascript:alert(1)" }).errors.href, /https/);
});

test("crawler detection", () => {
  assert.equal(botName("Mozilla/5.0 (compatible; Googlebot/2.1)"), "Googlebot");
  assert.equal(botName("Mozilla/5.0 ... GPTBot/1.2"), "GPTBot (OpenAI)");
  assert.equal(botName("Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537"), null);
});

test("secrets compare", () => {
  assert.equal(sameSecret("abc", "abc"), true);
  assert.equal(sameSecret("abc", "abd"), false);
  assert.equal(sameSecret("", ""), false);
});

test("views are written as 2.18 Billion or 446 Million", () => {
  const views = (v) => clean("homeHighlights", { songs: [{ title: "Vaaste", views: v }] }).errors.songs;
  assert.equal(views("1.73 Billion"), undefined);
  assert.equal(views("446 million"), undefined);
  for (const bad of ["1,730,000,000", "lots", "0x Billion"]) assert.match(views(bad), /2\.18 Billion/);
});

test("page texts: the starting data fits the admin's fields, nothing dropped", () => {
  const seed = JSON.parse(readFileSync(new URL("../seed/content.json", import.meta.url), "utf8"));
  const types = Object.keys(contentTypes).filter((t) => contentTypes[t].seedOnce);
  assert.equal(types.length, 5);
  for (const type of types) {
    const { data, errors } = clean(type, seed[type]);
    assert.deepEqual(errors, {}, type);
    assert.deepEqual(data, seed[type], type);
  }
});
