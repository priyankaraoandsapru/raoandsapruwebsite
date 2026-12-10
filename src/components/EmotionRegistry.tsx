"use client";

import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { useServerInsertedHTML } from "next/navigation";
import { useState, type ReactNode } from "react";

// Collects the styles Emotion (Chakra's engine) generates while server-rendering and flushes them into <head>
// via useServerInsertedHTML. Without it Emotion writes <style> tags inline in <body>, which the client tree
// doesn't expect, so React throws a hydration error and re-renders the whole page on the client.
export function EmotionRegistry({ children }: { children: ReactNode }) {
  const [{ cache, flush }] = useState(() => {
    const cache = createCache({ key: "css" });
    cache.compat = true;
    const insert = cache.insert;
    let inserted: { name: string; isGlobal: boolean }[] = [];
    cache.insert = (...args) => {
      const [selector, serialized] = args;
      if (cache.inserted[serialized.name] === undefined) inserted.push({ name: serialized.name, isGlobal: !selector });
      return insert(...args);
    };
    const flush = () => {
      const prev = inserted;
      inserted = [];
      return prev;
    };
    return { cache, flush };
  });

  useServerInsertedHTML(() => {
    const names = flush();
    if (!names.length) return null;
    let styles = "";
    let attr = cache.key;
    const globals: { name: string; style: string }[] = [];
    for (const { name, isGlobal } of names) {
      const style = cache.inserted[name];
      if (typeof style !== "string") continue;
      // Emotion writes an empty layer statement as "@layer reset" with no ";", glued to the next rule
      // ("@layer reset@layer base{…}"). Browsers then drop the whole base layer, keyframes included
      // (the marquees never moved). Restore the missing semicolon.
      if (isGlobal) globals.push({ name, style: style.replace(/(@layer [\w-]+(?:\s*,\s*[\w-]+)*)(?=@|$)/g, "$1;") });
      else {
        styles += style;
        attr += ` ${name}`;
      }
    }
    return (
      <>
        {globals.map(({ name, style }) => (
          <style key={name} data-emotion={`${cache.key}-global ${name}`} dangerouslySetInnerHTML={{ __html: style }} />
        ))}
        {styles && <style data-emotion={attr} dangerouslySetInnerHTML={{ __html: styles }} />}
      </>
    );
  });

  return <CacheProvider value={cache}>{children}</CacheProvider>;
}
