"use client";

import { useEffect, useState } from "react";
import { ReelLoader } from "./ReelLoader";
import s from "./Splash.module.css";

// Full-screen reel intro on a hard page load; the layout persists, so client navigations never show it again.
// Grows in from small, then on load zooms toward the viewer while fading out. A CSS timeout also fades it out, so it can never get stuck if JS fails.
export function Splash() {
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const finish = () => setTimeout(() => setDone(true), 500);
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    return () => window.removeEventListener("load", finish);
  }, []);

  if (gone) return null;
  return (
    <div className={`${s.splash} ${done ? s.out : ""}`} aria-hidden="true" onTransitionEnd={() => done && setGone(true)}>
      <div className={s.inner}>
        <ReelLoader size={110} />
        <p className={s.word}>RAO &amp; SAPRU FILMS</p>
      </div>
    </div>
  );
}
