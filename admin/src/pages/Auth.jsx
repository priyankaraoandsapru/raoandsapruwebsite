import { useState } from "react";
import { api } from "../api.js";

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
          <input type="password" required minLength={signup ? 8 : undefined} value={form.password} onChange={set("password")} autoComplete={signup ? "new-password" : "current-password"} />
          {signup && <span className="hint">At least 8 characters.</span>}
        </label>
        {signup && (
          <label>
            Admin access key
            <input type="password" required value={form.accessKey} onChange={set("accessKey")} autoComplete="off" />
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
