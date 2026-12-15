import { useState } from "react";
import { api } from "../api.js";

// Password field with an eye button that shows or hides what was typed.
export function SecretInput(props) {
  const [show, setShow] = useState(false);
  return (
    <span className="secret">
      <input {...props} type={show ? "text" : "password"} />
      <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? "Hide" : "Show"} aria-pressed={show} title={show ? "Hide" : "Show"}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {show && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </span>
  );
}

// Log in: email + password. Sign up: email + password + the admin access key.
export function Auth({ onDone }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", accessKey: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const signup = mode === "signup";

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = signup ? form : { email: form.email, password: form.password };
      const r = await api(`/auth/${mode}`, { method: "POST", body });
      onDone(r.admin);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="authWrap">
      <form className="card auth" onSubmit={submit}>
        <p className="brand">
          <img className="brandLogo" src={`${import.meta.env.BASE_URL}logo.png`} alt="" width="64" height="64" />
          RAO &amp; SAPRU <span>Admin</span>
        </p>
        <h1>{signup ? "Create admin account" : "Log in"}</h1>
        {signup && (
          <label>
            Name
            <input value={form.name} onChange={set("name")} autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input type="email" required value={form.email} onChange={set("email")} autoComplete="email" />
        </label>
        <label>
          Password
          <SecretInput required minLength={signup ? 8 : undefined} value={form.password} onChange={set("password")} autoComplete={signup ? "new-password" : "current-password"} />
          {signup && <span className="hint">At least 8 characters.</span>}
        </label>
        {signup && (
          <label>
            Admin access key
            <SecretInput required value={form.accessKey} onChange={set("accessKey")} autoComplete="off" />
            <span className="hint">Ask the site owner for this key.</span>
          </label>
        )}
        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}
        <button className="btn gold wide" disabled={busy}>
          {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
        </button>
        <p className="small center">
          {signup ? "Already have an account? " : "New admin? "}
          <button type="button" className="link" onClick={() => (setMode(signup ? "login" : "signup"), setError(""))}>
            {signup ? "Log in" : "Sign up with an access key"}
          </button>
        </p>
      </form>
    </div>
  );
}
