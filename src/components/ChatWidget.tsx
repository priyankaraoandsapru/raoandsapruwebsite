"use client";

import { useChat } from "@ai-sdk/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import s from "./ChatWidget.module.css";

const starters = ["Which films have you directed?", "Tell me about Radhika & Vinay", "How do I start a project?"];

// "Chat with Rao & Sapru AI": floating button bottom-right that opens a small streaming chat panel.
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat();
  const busy = status === "submitted" || status === "streaming";
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  // braces matter: Chrome's scrollIntoView returns a Promise, which React would treat as a cleanup function
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, status]);

  const send = (text: string) => {
    if (!text.trim() || busy) return;
    sendMessage({ text: text.trim() });
    setInput("");
    inputRef.current?.focus(); // a clicked suggestion disappears; keep focus inside the chat
  };
  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={s.wrap}>
      {open && (
        <section
          id="rsf-chat"
          className={s.panel}
          role="dialog"
          aria-labelledby="rsf-chat-title"
        >
          <header className={s.head}>
            <div>
              <h2 id="rsf-chat-title" className={s.title}>
                Rao &amp; Sapru AI
              </h2>
              <p className={s.sub}>Ask about our films, music and how to work with us.</p>
            </div>
            <button type="button" className={s.close} onClick={close} aria-label="Close chat">
              ×
            </button>
          </header>

          {/* data-lenis-prevent: let this list scroll itself instead of the page's smooth scroll */}
          <div className={s.log} role="log" aria-live="polite" data-lenis-prevent>
            {messages.length === 0 && (
              <div className={s.starters}>
                <p className={s.hint}>Namaste! Try one of these:</p>
                {starters.map((q) => (
                  <button key={q} type="button" className={s.chip} onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? s.user : s.bot}>
                <span className="sr-only">{m.role === "user" ? "You: " : "Rao & Sapru AI: "}</span>
                {m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
              </div>
            ))}
            {status === "submitted" && <div className={`${s.bot} ${s.typing}`}>Thinking…</div>}
            {error && (
              <div className={s.error}>
                Sorry, the chat isn&rsquo;t available right now. Please use the <Link href="/contact">enquiry form</Link>.
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            className={s.form}
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <label htmlFor="rsf-chat-input" className="sr-only">
              Your message
            </label>
            <input
              id="rsf-chat-input"
              ref={inputRef}
              className={s.input}
              value={input}
              maxLength={500}
              placeholder="Type your question…"
              autoComplete="off"
              onChange={(e) => setInput(e.currentTarget.value)}
            />
            <button type="submit" className={s.send} disabled={busy || !input.trim()} aria-label="Send">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 20.5 21 12 3 3.5v6.6L15 12 3 13.9z" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        ref={toggleRef}
        type="button"
        className={s.toggle}
        aria-expanded={open}
        aria-controls="rsf-chat"
        onClick={() => (open ? close() : setOpen(true))}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4z" strokeLinejoin="round" />
          <path d="M8 10h8M8 13h5" strokeLinecap="round" />
        </svg>
        <span className={s.toggleLabel}>{open ? "Close chat" : "Chat with Rao & Sapru AI"}</span>
      </button>
    </div>
  );
}
