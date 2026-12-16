import { useCallback, useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation } from "react-router";
import { api } from "./api.js";
import { Admins } from "./pages/Admins.jsx";
import { Auth } from "./pages/Auth.jsx";
import { ContentPage } from "./pages/Content.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { Leads } from "./pages/Leads.jsx";
import { publishView, warmPages } from "./publishView.js";

export function App() {
  const [admin, setAdmin] = useState(undefined); // undefined = checking, null = logged out
  const [meta, setMeta] = useState(null); // content types, views, site URL
  const [publish, setPublish] = useState(null);

  useEffect(() => {
    api("/auth/me").then((d) => setAdmin(d.admin), () => setAdmin(null));
  }, []);
  // reloaded on every page change, so the sidebar's Divisions list follows added or renamed divisions
  const { pathname } = useLocation();
  useEffect(() => {
    if (admin) api("/admin/types").then(setMeta, () => {});
  }, [admin, pathname]);

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" });
    setAdmin(null);
  }, []);

  const [status, setStatus] = useState(null); // the server's publish state, when it tracks one (VPS)
  const refreshStatus = useCallback(() => api("/admin/publish").then(setStatus, () => {}), []);
  useEffect(() => {
    if (admin) refreshStatus();
  }, [admin, refreshStatus]);
  const view = publishView(status);
  // keep checking while a publish is waiting or building
  useEffect(() => {
    if (!view?.busy) return;
    const t = setInterval(refreshStatus, 10000);
    return () => clearInterval(t);
  }, [view?.busy, refreshStatus]);

  const doPublish = async () => {
    setPublish({ busy: true });
    try {
      const r = await api("/admin/publish", { method: "POST" });
      if (!r.instant) {
        setPublish({ ok: r.message });
        return refreshStatus();
      }
      // content is live; now open every page once so visitors get the rebuilt pages straight away
      const step = (done, total) => setPublish({ busy: true, pct: 10 + Math.round((90 * done) / total), text: `Updating pages… ${done} of ${total}` });
      step(0, r.paths.length || 1);
      const failed = meta?.siteUrl ? await warmPages(meta.siteUrl, r.paths, step) : 0;
      setPublish(
        failed
          ? { pct: 100, ok: `Published. ${failed} page${failed > 1 ? "s" : ""} didn't load; they update on their first visit.` }
          : { pct: 100, ok: "Published. The website shows the latest content." },
      );
    } catch (e) {
      setPublish({ error: e.message });
    }
  };
  // the tracked server state wins over the one-off "Publishing started" reply
  const shown = view ?? publish;

  if (admin === undefined) return <p className="center muted">Loading…</p>;
  if (!admin) return <Auth onDone={setAdmin} />;
  const isAdmin = admin.role !== "editor"; // editors add and edit; only admins delete and manage accounts

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          <img className="brandLogo" src={`${import.meta.env.BASE_URL}logo.png`} alt="" width="64" height="64" />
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
          {isAdmin && (
            <>
              <p className="navHead">Settings</p>
              <NavLink to="/admins">Admins</NavLink>
            </>
          )}
        </nav>
        <div className="me">
          <span title={admin.email}>
            {admin.name || admin.email}
            {!isAdmin && <span className="pill">Editor</span>}
          </span>
          <button type="button" className="link" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="top">
          <p className="muted small">Content changes go live on the website after you publish.</p>
          <div className="publish">
            <span role="status" className="small">
              {shown?.pct != null && (
                <span className="progress" role="progressbar" aria-label="Publishing" aria-valuenow={shown.pct} aria-valuemin={0} aria-valuemax={100}>
                  <span style={{ width: `${shown.pct}%` }} />
                  <b>{shown.pct}%</b>
                </span>
              )}
              {shown?.text && <span className="muted">{shown.text}</span>}
              {shown?.ok && <span className="ok">{shown.ok}</span>}
              {shown?.error && <span className="err">{shown.error}</span>}
            </span>
            <button type="button" className="btn gold" onClick={doPublish} disabled={publish?.busy || view?.busy}>
              {publish?.busy || view?.busy ? "Publishing…" : "Publish to website"}
            </button>
          </div>
        </header>
        <main className="page">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/leads" element={<Leads canDelete={isAdmin} />} />
            <Route path="/content/:id" element={meta ? <ContentPage meta={meta} canDelete={isAdmin} /> : <p className="muted">Loading…</p>} />
            {isAdmin && <Route path="/admins" element={<Admins />} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
