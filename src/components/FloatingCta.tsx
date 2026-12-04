"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { EnquiryButton } from "./Enquiry";
import s from "./FloatingCta.module.css";

// Persistent "Start a Project" pill once the visitor scrolls past the first screen.
export function FloatingCta() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    // hidden near the bottom so it doesn't cover the footer (which has its own Start a Project button)
    const onScroll = () =>
      setShow(window.scrollY > window.innerHeight * 0.8 && window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (pathname === "/contact") return null;
  return (
    <div className={`${s.fab} ${show ? s.show : ""}`} inert={!show}>
      <EnquiryButton className={`btn btn--gold ${s.btn}`}>Start a Project</EnquiryButton>
    </div>
  );
}
