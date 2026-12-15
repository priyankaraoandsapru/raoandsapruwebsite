"use client";

import { useEffect, useState, type FormEvent } from "react";
import s from "./links.module.css";

const API = "/data-admin/api/owner";
type Credit = { name: string; url?: string };

async function call(path: string, method: string, body?: object) {
  const r = await fetch(`${API}${path}`, {
    method,
    credentials: "same-origin",
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data;
}

// a small form: runs `send` with its fields, shows the server's message or error
function Form({ title, children, send }: { title: string; children: React.ReactNode; send: (f: FormData) => Promise<string | undefined> }) {
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      setNote({ ok: true, text: (await send(new FormData(e.currentTarget))) ?? "Saved." });
    } catch (err) {
      setNote({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className={s.card} onSubmit={submit}>
      <h2 className="h3">{title}</h2>
      {children}
      <button type="submit" className="btn btn--gold" disabled={busy}>
        {busy ? "Saving…" : "Save"}
      </button>
      {note && (
        <p role={note.ok ? "status" : "alert"} className={note.ok ? s.ok : s.err}>
          {note.text}
        </p>
      )}
    </form>
  );
}

const field = (f: FormData, k: string) => String(f.get(k) ?? "");

export function LinksManager() {
  const [me, setMe] = useState<{ login: string; credit: Credit } | null | undefined>(undefined);

  useEffect(() => {
    call("/me", "GET").then(setMe, () => setMe(null));
  }, []);

  if (me === undefined) return <p>Loading…</p>;

  if (!me)
    return (
      <Form
        title="Log In"
        send={async (f) => {
          setMe(await call("/login", "POST", { login: field(f, "login"), password: field(f, "password") }));
          return "Logged in.";
        }}
      >
        <label className={s.field}>
          Login
          <input name="login" autoComplete="username" required />
        </label>
        <label className={s.field}>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
      </Form>
    );

  return (
    <>
      <p className={s.who}>
        Logged in as <strong>{me.login}</strong>{" "}
        <button type="button" className={s.linkBtn} onClick={() => call("/logout", "POST").finally(() => setMe(null))}>
          Log out
        </button>
      </p>

      <Form
        title="“Designed By” In The Footer"
        send={async (f) => {
          const r = await call("/credit", "PUT", { name: field(f, "name"), url: field(f, "url") });
          setMe({ ...me, credit: r.credit });
          return r.message;
        }}
      >
        <label className={s.field}>
          Name
          <input name="name" defaultValue={me.credit.name} required maxLength={100} />
        </label>
        <label className={s.field}>
          Link (optional)
          <input name="url" type="url" defaultValue={me.credit.url} placeholder="https://" maxLength={500} />
        </label>
      </Form>

      <Form title="Admin Access Key" send={async (f) => (await call("/access-key", "PUT", { key: field(f, "key") })).message}>
        <p className={s.help}>New admin accounts need this key to sign up at /data-admin. Existing admins are not affected.</p>
        <label className={s.field}>
          New access key
          <input name="key" type="password" autoComplete="new-password" required minLength={8} />
        </label>
      </Form>

      <Form
        title="Change Your Password"
        send={async (f) => (await call("/password", "PUT", { current: field(f, "current"), next: field(f, "next") })).message}
      >
        <label className={s.field}>
          Current password
          <input name="current" type="password" autoComplete="current-password" required />
        </label>
        <label className={s.field}>
          New password
          <input name="next" type="password" autoComplete="new-password" required minLength={8} />
        </label>
      </Form>
    </>
  );
}
