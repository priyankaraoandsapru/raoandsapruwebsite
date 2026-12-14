import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router";
import { api, imgUrl, uploadImage } from "../api.js";

const slugify = (s = "") => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

// /content/:id — one sidebar item: a content type, optionally narrowed by a filter (e.g. Love Songs).
export function ContentPage({ meta }) {
  const { id } = useParams();
  const sec = meta.sections.find((s) => s.items.some((i) => i.id === id));
  const item = sec?.items.find((i) => i.id === id);
  const type = item && meta.types[item.type];
  if (!type) return <p>Unknown section.</p>;
  return <TypeManager key={id} typeName={item.type} type={type} view={item.filter ? { ...item, section: sec.title } : { label: item.label, section: sec.title }} siteUrl={meta.siteUrl} />;
}

// does an item belong in this filtered view (every filter key must match one of its values)
const inView = (view, data) => !view?.filter || Object.entries(view.filter).every(([k, vals]) => vals.includes(data[k]));
// new items start with the first value of each filter (e.g. category Music video, song type Love)
const viewDefaults = (view) => Object.fromEntries(Object.entries(view?.filter ?? {}).map(([k, vals]) => [k, vals[0]]));

function TypeManager({ typeName, type, view, siteUrl }) {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null); // { id?, data }
  const [error, setError] = useState("");

  const load = useCallback(() => api(`/admin/content/${typeName}`).then((d) => setItems(d.items), (e) => setError(e.message)), [typeName]);
  useEffect(() => {
    load();
  }, [load]);

  const shown = items?.filter((i) => inView(view, i.data)) ?? [];
  const title = view?.label ?? type.label;

  if (!items) return <p className="muted">{error || "Loading…"}</p>;

  // single-item sections (New Release, Home Page Cards) open straight in the editor
  if (type.singleton) {
    return (
      <section>
        <p className="crumb">{view?.section}</p>
        <h1>{title}</h1>
        {type.help && <p className="muted">{type.help}</p>}
        <Editor key={items[0]?.id ?? "new"} typeName={typeName} type={type} initial={items[0] ?? { data: {} }} siteUrl={siteUrl} onSaved={load} />
      </section>
    );
  }

  if (editing) {
    return (
      <section>
        <button type="button" className="link" onClick={() => setEditing(null)}>
          ← Back to {title}
        </button>
        <h1>{editing.id ? `Edit: ${editing.data[type.titleField] ?? ""}` : `Add to ${title}`}</h1>
        <Editor
          typeName={typeName}
          type={type}
          view={view}
          initial={editing}
          siteUrl={siteUrl}
          onSaved={() => {
            setEditing(null);
            load();
          }}
          onCancel={() => setEditing(null)}
        />
      </section>
    );
  }

  const move = async (index, dir) => {
    const ids = items.map((i) => i.id);
    const a = ids.indexOf(shown[index].id);
    const b = ids.indexOf(shown[index + dir].id);
    [ids[a], ids[b]] = [ids[b], ids[a]];
    setItems(ids.map((id) => items.find((i) => i.id === id)));
    await api(`/admin/content/${typeName}/order`, { method: "PATCH", body: { ids } });
  };
  const remove = async (item) => {
    if (!confirm(`Delete “${item.data[type.titleField]}”? This can't be undone.`)) return;
    await api(`/admin/content/${typeName}/${item.id}`, { method: "DELETE" });
    load();
  };

  const thumbField = type.fields.find((f) => f.type === "image");
  return (
    <section>
      <div className="row between">
        <div>
          <p className="crumb">{view?.section}</p>
          <h1>{title}</h1>
          {type.help && <p className="muted">{type.help}</p>}
        </div>
        <button type="button" className="btn gold" onClick={() => setEditing({ data: viewDefaults(view) })}>
          + Add new
        </button>
      </div>
      {shown.length === 0 ? (
        <p className="muted">Nothing here yet.</p>
      ) : (
        <ul className="list">
          {shown.map((item, i) => {
            const thumb = thumbField && item.data[thumbField.key];
            return (
              <li key={item.id} className="listItem">
                <span className="thumb">{thumb ? <img src={imgUrl(thumb.src, siteUrl)} alt="" /> : null}</span>
                <span className="grow">
                  <strong>{item.data[type.titleField] || "(untitled)"}</strong>
                  <span className="muted small">{summary(type, item.data)}</span>
                </span>
                <span className="actions">
                  <button type="button" className="icon" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button type="button" className="icon" aria-label="Move down" disabled={i === shown.length - 1} onClick={() => move(i, 1)}>
                    ↓
                  </button>
                  <button type="button" className="btn small" onClick={() => setEditing(item)}>
                    Edit
                  </button>
                  <button type="button" className="btn small danger" onClick={() => remove(item)}>
                    Delete
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const summary = (type, d) =>
  type.fields
    .filter((f) => ["select", "number"].includes(f.type) && d[f.key] != null)
    .map((f) => (f.type === "select" ? f.options.find((o) => o.value === d[f.key])?.label : d[f.key]))
    .join(" · ");

function Editor({ typeName, type, view, initial, siteUrl, onSaved, onCancel }) {
  const [data, setData] = useState(initial.data ?? {});
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const path = initial.id && !type.singleton ? `/admin/content/${typeName}/${initial.id}` : `/admin/content/${typeName}`;
      await api(path, { method: initial.id && !type.singleton ? "PUT" : "POST", body: { data } });
      setErrors({});
      setMsg({ ok: "Saved. Publish to show it on the website." });
      onSaved?.();
    } catch (err) {
      setErrors(err.errors ?? {});
      setMsg({ error: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={save} noValidate>
      {type.fields.map((f) => (
        <Field
          key={f.key}
          f={view?.filter?.[f.key] && f.type === "select" ? { ...f, options: f.options.filter((o) => view.filter[f.key].includes(o.value)) } : f}
          value={data[f.key]}
          onChange={(v) => set(f.key, v)}
          error={errors[f.key]}
          siteUrl={siteUrl}
          suggestSlug={f.type === "slug" ? () => set(f.key, slugify(data[type.titleField])) : undefined}
        />
      ))}
      <div className="row formActions">
        <button className="btn gold" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
        {msg?.ok && <span className="ok small">{msg.ok}</span>}
        {msg?.error && (
          <span className="err small" role="alert">
            {msg.error}
          </span>
        )}
      </div>
    </form>
  );
}

function Field({ f, value, onChange, error, siteUrl, suggestSlug }) {
  const id = `f-${f.key}`;
  const label = (
    <span className="labelText">
      {f.label}
      {f.required && <span className="req"> *</span>}
    </span>
  );
  const help = (f.help || error) && <span className={error ? "err small" : "hint"}>{error || f.help}</span>;

  switch (f.type) {
    case "textarea":
      return (
        <label className="field">
          {label}
          <textarea id={id} rows={f.max && f.max < 500 ? 3 : 6} value={value ?? ""} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
          {help}
        </label>
      );
    case "boolean":
      return (
        <label className="field check">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          {label}
        </label>
      );
    case "select":
      return (
        <label className="field">
          {label}
          <select value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)} aria-invalid={!!error}>
            <option value="">Choose…</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {help}
        </label>
      );
    case "number":
      return (
        <label className="field narrow">
          {label}
          <input type="number" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))} aria-invalid={!!error} />
          {help}
        </label>
      );
    case "image":
      return (
        <div className="field">
          {label}
          <ImageInput value={value} onChange={onChange} siteUrl={siteUrl} />
          {help}
        </div>
      );
    case "images":
      return (
        <div className="field">
          {label}
          <div className="gallery">
            {(value ?? []).map((img, i) => (
              <ImageInput key={img.src + i} value={img} siteUrl={siteUrl} onChange={(v) => onChange((value ?? []).flatMap((x, j) => (j === i ? (v ? [v] : []) : [x])))} />
            ))}
            <ImageInput siteUrl={siteUrl} multiple onChange={(added) => onChange([...(value ?? []), ...added])} />
          </div>
          {help}
        </div>
      );
    case "list":
      return (
        <fieldset className="field listField">
          <legend>{label}</legend>
          {(value ?? []).map((row, i) => (
            <div key={i} className="listRow">
              {f.fields.map((sf) => (
                <Field
                  key={sf.key}
                  f={{ ...sf, key: `${f.key}-${i}-${sf.key}` }}
                  value={row[sf.key]}
                  siteUrl={siteUrl}
                  onChange={(v) => onChange(value.map((r, j) => (j === i ? { ...r, [sf.key]: v } : r)))}
                />
              ))}
              <button type="button" className="icon" aria-label="Remove row" onClick={() => onChange(value.filter((_, j) => j !== i))}>
                ×
              </button>
            </div>
          ))}
          <button type="button" className="btn small" onClick={() => onChange([...(value ?? []), {}])}>
            + Add row
          </button>
          {help}
        </fieldset>
      );
    default: {
      // text, slug, url, youtube
      const shown = f.type === "youtube" && value && /^[\w-]{11}$/.test(value) ? `https://youtu.be/${value}` : (value ?? "");
      return (
        <label className="field">
          {label}
          <span className="row">
            <input
              id={id}
              className="grow"
              type={f.type === "url" || f.type === "youtube" ? "url" : "text"}
              value={shown}
              onChange={(e) => onChange(e.target.value)}
              aria-invalid={!!error}
              placeholder={f.type === "youtube" ? "https://youtu.be/…" : f.type === "url" ? "https://…" : undefined}
            />
            {suggestSlug && (
              <button type="button" className="btn small" onClick={suggestSlug}>
                From title
              </button>
            )}
          </span>
          {help}
        </label>
      );
    }
  }
}

// Shows the current image with alt text, or an upload button. With `multiple`, onChange gets an array of uploads.
function ImageInput({ value, onChange, siteUrl, multiple }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    setBusy(true);
    setError("");
    const added = [];
    for (const file of files) {
      try {
        added.push({ ...(await uploadImage(file)), alt: "" });
      } catch (err) {
        setError(`${file.name}: ${err.message}`);
      }
    }
    setBusy(false);
    // gallery: hand back every upload at once (one state update); single image: just the one
    if (added.length) onChange(multiple ? added : added[0]);
  };

  if (value?.src) {
    return (
      <div className="imgBox">
        <img src={imgUrl(value.src, siteUrl)} alt="" />
        <input aria-label="Image description (alt text)" placeholder="Describe the image (for screen readers & SEO)" value={value.alt ?? ""} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
        <button type="button" className="btn small danger" onClick={() => onChange(undefined)}>
          Remove
        </button>
      </div>
    );
  }
  return (
    <div className="imgBox empty">
      <label className="btn small">
        {busy ? "Uploading…" : multiple ? "+ Upload images" : "Upload image"}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple={multiple} hidden onChange={pick} disabled={busy} />
      </label>
      <span className="hint">JPG, PNG, WebP, AVIF or GIF, up to 8 MB.</span>
      {error && <span className="err small">{error}</span>}
    </div>
  );
}
