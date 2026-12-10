"use client";

import { useState } from "react";
import { YouTubePlayer } from "./YouTubePlayer";
import s from "./VideoReel.module.css";

// The trailer (or first video) in a large player; other videos of the project switch into it.
export function VideoReel({ videos }: { videos: { title: string; id: string }[] }) {
  const [i, setI] = useState(0);
  const v = videos[i];
  return (
    <div className={s.reel}>
      <div className={s.screen}>
        <YouTubePlayer id={v.id} title={v.title} />
      </div>
      {videos.length > 1 && (
        <ul className={s.list} aria-label="Videos">
          {videos.map((x, n) => (
            <li key={x.id}>
              <button type="button" className={s.item} aria-pressed={n === i} onClick={() => setI(n)}>
                <span className={s.num}>{String(n + 1).padStart(2, "0")}</span>
                {x.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
