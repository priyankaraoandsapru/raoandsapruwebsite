import assert from "node:assert/strict";
import { test } from "node:test";
import { classicGroups, viewsInMillions, type Classic } from "./projects.ts";

test("classicGroups: legends first, every song lands somewhere, empty groups dropped", () => {
  const classics: Classic[] = [
    { title: "Janam Samjha Karo", kind: "pop", artists: "Asha Bhosle, ft. Milind Soman" },
    { title: "Dil Kahin Hosh Kahin", kind: "ghazal", artists: "Jagjit Singh, Asha Bhosle" },
    { title: "Oh Saahiba", kind: "ghazal", artists: "Pankaj Udhas" },
    { title: "Dasht-e-Veeran", kind: "ghazal", artists: "Ghulam Ali" },
    { title: "Tera Mera Pyaar Sanam", kind: "remix", artists: "Falguni Pathak" },
    { title: "Chadti Jawani", kind: "remix" },
    { title: "Man Mein Ram Basale", kind: "bhajan", artists: "Jagjit Singh" },
  ];
  const groups = classicGroups(classics, {
    legends: ["Asha Bhosle", "Jagjit Singh", "Pankaj Udhas", "Aryans"].map((name) => ({ name })),
    legendsTitle: "With All The Legends",
    remixTitle: "All Time Greats",
    bhajanTitle: "With The Gods Of Music",
    popLabel: "Pop Songs",
    ghazalLabel: "Ghazals",
    remixLabel: "Remix's",
    bhajanLabel: "Bhajan's",
  });
  assert.deepEqual(
    groups.map((g) => [g.id, g.type, g.items.length]),
    [
      ["with-asha-bhosle", "Pop Songs", 2],
      ["with-jagjit-singh", "Ghazals", 1],
      ["with-pankaj-udhas", "Ghazals", 1],
      ["with-all-the-legends", "Ghazals & Pop Songs", 1],
      ["all-time-greats", "Remix's", 2],
      ["with-the-gods-of-music", "Bhajan's", 1],
    ],
  );
  assert.equal(new Set(groups.flatMap((g) => g.items)).size, classics.length);
});

test("viewsInMillions: billions above millions", () => {
  assert.equal(viewsInMillions("1.05 Billion"), 1050);
  assert.equal(viewsInMillions("621.14 Million"), 621.14);
  assert.equal(viewsInMillions(undefined), 0);
});
