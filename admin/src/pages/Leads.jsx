import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";

// Same list as the website's enquiry form (src/lib/enquiry.ts).
const TYPES = [
  "Feature film / series production",
  "Music video",
  "TV commercial / ad film",
  "Corporate film",
  "Live event / multi-camera shoot",
  "Artist / talent",
  "General",
];

// Enquiries from the website's contact form, one tab per enquiry type.
export function Leads({ canDelete }) {
  const [tab, setTab] = useState("all");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => api(`/admin/leads?type=${encodeURIComponent(tab)}`).then(setData, (e) => setError(e.message)), [tab]);
  useEffect(() => {
    load();
  }, [load]);

  const count = (t) => (t === "all" ? (data?.counts ?? []).reduce((s, c) => s + c.n, 0) : (data?.counts.find((c) => c.type === t)?.n ?? 0));
  const unread = (t) => (t === "all" ? (data?.counts ?? []).reduce((s, c) => s + c.unread, 0) : (data?.counts.find((c) => c.type === t)?.unread ?? 0));

  const markRead = async (lead, read) => {
    await api(`/admin/leads/${lead.id}`, { method: "PATCH", body: { read } });
    load();
  };
  const remove = async (lead) => {
    if (!confirm(`Delete the enquiry from ${lead.name}?`)) return;
    await api(`/admin/leads/${lead.id}`, { method: "DELETE" });
    load();
  };

  return (
    <section>
      <h1>Enquiries</h1>
      <p className="muted">Enquiries sent through the website&rsquo;s contact form.</p>
      <div className="tabs" role="tablist" aria-label="Enquiry type">
        {["all", ...TYPES].map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "tab on" : "tab"} onClick={() => setTab(t)}>
            {t === "all" ? "All" : t}
            <span className="count">{count(t)}</span>
            {unread(t) > 0 && <span className="dot" aria-label={`${unread(t)} unread`} />}
          </button>
        ))}
      </div>

      {error && <p className="err">{error}</p>}
      {!data ? (
        <p className="muted">Loading…</p>
      ) : data.leads.length === 0 ? (
        <p className="muted">No enquiries here yet.</p>
      ) : (
        <ul className="leads">
          {data.leads.map((l) => (
            <li key={l.id} className={l.read ? "card lead" : "card lead unread"}>
              <div className="row between">
                <div>
                  <strong>{l.name}</strong> <span className="pill">{l.type}</span>
                  {!l.read && <span className="pill new">New</span>}
                </div>
                <time className="muted small" dateTime={l.createdAt}>
                  {new Date(l.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </time>
              </div>
              <p className="small">
                <a href={`mailto:${l.email}`}>{l.email}</a>
                {l.phone && (
                  <>
                    {" · "}
                    <a href={`tel:${l.phone.replace(/[^\d+]/g, "")}`}>{l.phone}</a>
                  </>
                )}
              </p>
              <p className="message">{l.message}</p>
              <div className="row">
                <button type="button" className="btn small" onClick={() => markRead(l, !l.read)}>
                  Mark as {l.read ? "unread" : "read"}
                </button>
                {canDelete && (
                  <button type="button" className="btn small danger" onClick={() => remove(l)}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
