import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { SecretInput } from "./Auth.jsx";

// Admin accounts: list, add a new admin directly (no access key needed when added from here), remove.
export function Admins() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "editor" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api("/admin/admins").then(setData), []);
  useEffect(() => {
    load();
  }, [load]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await api("/admin/admins", { method: "POST", body: form });
      setMsg({ ok: `${form.email} can now log in.` });
      setForm({ name: "", email: "", password: "", role: "editor" });
      load();
    } catch (err) {
      setMsg({ error: err.message });
    } finally {
      setBusy(false);
    }
  };
  const setRole = async (a, role) => {
    try {
      await api(`/admin/admins/${a.id}`, { method: "PATCH", body: { role } });
      load();
    } catch (err) {
      alert(err.message);
    }
  };
  const remove = async (a) => {
    if (!confirm(`Remove admin access for ${a.email}?`)) return;
    try {
      await api(`/admin/admins/${a.id}`, { method: "DELETE" });
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <section>
      <h1>Admins</h1>
      <div className="grid2">
        <div className="card">
          <h2>Current admins</h2>
          {!data ? (
            <p className="muted">Loading…</p>
          ) : (
            <ul className="list">
              {data.admins.map((a) => (
                <li key={a.id} className="listItem">
                  <span className="grow">
                    <strong>{a.name || a.email}</strong>
                    <span className="muted small">
                      {a.email} · added {a.addedBy === "signup" ? "by signing up" : `by ${a.addedBy}`}
                    </span>
                  </span>
                  {a.id === data.me ? (
                    <span className="pill">You · Admin</span>
                  ) : (
                    <>
                      <select aria-label={`Access for ${a.email}`} value={a.role} onChange={(e) => setRole(a, e.target.value)}>
                        <option value="admin">Admin</option>
                        <option value="editor">Editor</option>
                      </select>
                      <button type="button" className="btn small danger" onClick={() => remove(a)}>
                        Remove
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <form className="card form" onSubmit={add}>
          <h2>Add an admin or editor</h2>
          <label className="field">
            <span className="labelText">Name</span>
            <input value={form.name} onChange={set("name")} />
          </label>
          <label className="field">
            <span className="labelText">Email *</span>
            <input type="email" required value={form.email} onChange={set("email")} />
          </label>
          <label className="field">
            <span className="labelText">Access *</span>
            <select value={form.role} onChange={set("role")}>
              <option value="editor">Editor: can add and edit content, can't delete</option>
              <option value="admin">Admin: full access, including delete and managing admins</option>
            </select>
          </label>
          <label className="field">
            <span className="labelText">Temporary password *</span>
            <SecretInput required minLength={8} value={form.password} onChange={set("password")} autoComplete="new-password" />
            <span className="hint">At least 8 characters. Share it privately; they log in with this email and password.</span>
          </label>
          <div className="row formActions">
            <button className="btn gold" disabled={busy}>
              {busy ? "Adding…" : form.role === "editor" ? "Add editor" : "Add admin"}
            </button>
            {msg?.ok && <span className="ok small">{msg.ok}</span>}
            {msg?.error && <span className="err small">{msg.error}</span>}
          </div>
        </form>
      </div>
    </section>
  );
}
