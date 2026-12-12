import { useCallback, useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router";
import { api } from "./api.js";
import { Admins } from "./pages/Admins.jsx";
import { Auth } from "./pages/Auth.jsx";
import { ContentPage } from "./pages/Content.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { Leads } from "./pages/Leads.jsx";

export function App() {
  const [admin, setAdmin] = useState(undefined); // undefined = checking, null = logged out
  const [meta, setMeta] = useState(null); // content types, views, site URL
  const [publish, setPublish] = useState(null);

  useEffect(() => {
    api("/auth/me").then((d) => setAdmin(d.admin), () => setAdmin(null));
  }, []);
  useEffect(() => {
    if (admin) api("/admin/types").then(setMeta);
  }, [admin]);

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" });
    setAdmin(null);
  }, []);

  const doPublish = async () => {
    setPublish({ busy: true });
    try {
      const r = await api("/admin/publish", { method: "POST" });
      setPublish({ ok: r.message });
    } catch (e) {
      setPublish({ error: e.message });
    }
  };

  if (admin === undefined) return <p className="center muted">Loading…</p>;
  if (!admin) return <Auth onDone={setAdmin} />;

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          RAO &amp; SAPRU <span>Admin</span>
        </div>
        <nav aria-label="Admin">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/leads">Leads</NavLink>
          {/* one group per part of the website: Home Page, Films, Music, Talents, About & General */}
          {meta?.sections.map((sec) => (
            <details key={sec.title} className="navGroup" open>
              <summary className="navHead">{sec.title}</summary>
              {sec.items.map((it) => (
                <NavLink key={it.id} to={`/content/${it.id}`}>
                  {it.label}
                </NavLink>
              ))}
            </details>
          ))}
          <p className="navHead">Settings</p>
          <NavLink to="/admins">Admins</NavLink>
        </nav>
        <div className="me">
          <span title={admin.email}>{admin.name || admin.email}</span>
          <button type="button" className="link" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="top">
          <p className="muted small">Content changes go live on the website after you publish.</p>
          <div className="publish">
            {publish?.ok && <span className="ok small">{publish.ok}</span>}
            {publish?.error && <span className="err small">{publish.error}</span>}
            <button type="button" className="btn gold" onClick={doPublish} disabled={publish?.busy}>
              {publish?.busy ? "Publishing…" : "Publish to website"}
            </button>
          </div>
        </header>
        <main className="page">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/content/:id" element={meta ? <ContentPage meta={meta} /> : <p className="muted">Loading…</p>} />
            <Route path="/admins" element={<Admins />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
