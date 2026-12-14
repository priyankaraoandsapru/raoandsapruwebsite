"use client";

import { useEffect, useState } from "react";
import type { Social } from "@/config/site";
import s from "./SocialDock.module.css";

const icon = (d: string, fill = false) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// Brand colour per network (the button background) and its icon.
const brands: Record<string, { cls: string; icon: React.ReactNode; name: string }> = {
  Instagram: { cls: s.instagram, name: "Instagram", icon: icon("M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.5h.01") },
  Facebook: { cls: s.facebook, name: "Facebook", icon: icon("M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z") },
  YouTube: { cls: s.youtube, name: "YouTube", icon: icon("M8.5 6.5v11l9-5.5z", true) },
  IMDb: { cls: s.imdb, name: "IMDb", icon: <span className={s.imdbText}>IMDb</span> },
  LinkedIn: { cls: s.linkedin, name: "LinkedIn", icon: icon("M4 9h3.5v11H4zM5.75 3.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM10.5 9H14v1.6c.5-1 1.8-1.9 3.6-1.9 3 0 3.4 2 3.4 4.6V20h-3.5v-5.8c0-1.4-.1-2.7-1.8-2.7s-2 1.2-2 2.6V20h-3.2z", true) },
  X: { cls: s.x, name: "X (Twitter)", icon: icon("M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78zm-1.08 16.17h1.7L7.4 4.74H5.58z", true) },
};

// IMDb: the admin's "IMDb" social link, else Radhika Rao's profile (it lists the duo's directed work)
const ORDER = ["Instagram", "Facebook", "YouTube", "IMDb", "LinkedIn", "X"];
// Social links bottom-left, tucked behind a toggle button; they fan out upward when opened.
export function SocialDock({ socials, imdb }: { socials: Social[]; imdb?: string }) {
  const links: Social[] = [
    ...ORDER.flatMap((label) => {
      const href = socials.find((x) => x.label === label)?.href ?? (label === "IMDb" ? imdb : undefined);
      return href ? [{ label, href }] : [];
    }),
    // networks added in the admin as "Other": their own name, icon and colour
    ...socials.filter((x) => !ORDER.includes(x.label) && x.href),
  ];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav className={s.dock} aria-label="Social media" data-open={open || undefined}>
      <ul id="social-links" className={s.list} inert={!open}>
        {links.map((l, i) => (
          <li key={l.label} style={{ "--i": links.length - i } as React.CSSProperties}>
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${s.link} ${brands[l.label]?.cls ?? ""}`}
              style={brands[l.label] ? undefined : { background: l.color || "var(--gold)" }}
              title={brands[l.label]?.name ?? l.name ?? l.label}
            >
              {brands[l.label]?.icon ??
                (l.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element -- tiny admin-uploaded icon, any host
                  <img src={l.icon.src} alt="" width={20} height={20} />
                ) : (
                  <span className={s.imdbText}>{(l.name ?? l.label).slice(0, 2)}</span>
                ))}
              <span className="sr-only">{brands[l.label]?.name ?? l.name ?? l.label} (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      <button type="button" className={s.toggle} aria-expanded={open} aria-controls="social-links" onClick={() => setOpen((o) => !o)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          {open ? (
            <path d="M6 6l12 12M18 6 6 18" />
          ) : (
            <>
              <circle cx="6" cy="12" r="2.2" />
              <circle cx="18" cy="6" r="2.2" />
              <circle cx="18" cy="18" r="2.2" />
              <path d="M8 11l8-4M8 13l8 4" />
            </>
          )}
        </svg>
        <span className="sr-only">{open ? "Hide social links" : "Show social links"}</span>
      </button>
    </nav>
  );
}
