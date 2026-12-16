"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import s from "./YouTubePlayer.module.css";

// YouTube facade: a poster frame and play button first; the real player (≈1 MB of script) loads only on press.
// Fills its parent, so the parent sets the size (e.g. aspect-ratio: 16 / 9).
export function YouTubePlayer({ id, title, preload = false }: { id: string; title: string; preload?: boolean }) {
  const [playing, setPlaying] = useState<string | null>(null);
  // YouTube has no full-size (maxres) frame when the uploaded thumbnail is under 1280×720: fall back to hqdefault
  const [lowRes, setLowRes] = useState<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  // Tells containers (e.g. AutoSlider) when the video plays or stops: YouTube's embed posts its player state to us
  // once asked to ("listening"); we re-dispatch it as a bubbling "videostate" DOM event from the iframe.
  useEffect(() => {
    if (playing !== id) return;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      let msg: { event?: string; info?: number | { playerState?: number } };
      try {
        msg = JSON.parse(e.data);
      } catch {
        return;
      }
      const state = msg.event === "onStateChange" ? msg.info : typeof msg.info === "object" ? msg.info?.playerState : undefined;
      if (typeof state === "number" && state !== -1 && state !== 3) // ignore "unstarted" and "buffering"
        frame.current?.dispatchEvent(new CustomEvent("videostate", { bubbles: true, detail: { playing: state === 1 } }));
    };
    window.addEventListener("message", onMessage);
    const el = frame.current;
    return () => {
      window.removeEventListener("message", onMessage);
      el?.dispatchEvent(new CustomEvent("videostate", { bubbles: true, detail: { playing: false } }));
    };
  }, [playing, id]);

  return playing === id ? (
    <iframe
      ref={frame}
      className={s.fill}
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`}
      onLoad={(e) => e.currentTarget.contentWindow?.postMessage(JSON.stringify({ event: "listening", id, channel: "widget" }), "*")}
      title={title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  ) : (
    <button type="button" className={`${s.fill} ${s.poster}`} onClick={() => setPlaying(id)}>
      <Image
        src={`https://i.ytimg.com/vi/${id}/${lowRes === id ? "hqdefault" : "maxresdefault"}.jpg`}
        alt=""
        fill
        sizes="(min-width: 1320px) 1280px, 94vw"
        preload={preload}
        onError={() => setLowRes(id)}
      />
      <span className={s.play} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
          <path d="M8 5.5v13l10.5-6.5z" />
        </svg>
      </span>
      <span className={s.caption}>
        <span className="sr-only">Play video: </span>
        {title}
      </span>
    </button>
  );
}
