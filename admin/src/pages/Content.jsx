import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { api, imgUrl, uploadImage, uploadVideo } from "../api.js";

const slugify = (s = "") => s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

// /content/:id — one sidebar item: a content type, optionally narrowed by a filter (e.g. Love Songs).
export function ContentPage({ meta, canDelete, onPublish }) {
  const { id } = useParams();
  const sec = meta.sections.find((s) => s.items.some((i) => i.id === id));
  const item = sec?.items.find((i) => i.id === id);
  const type = item && meta.types[item.type];
  if (!type) return <p>Unknown section.</p>;
  return <TypeManager key={id} typeName={item.type} type={type} view={item.filter ? { ...item, section: sec.title } : { label: item.label, section: sec.title }} siteUrl={meta.siteUrl} canDelete={canDelete} onPublish={onPublish} />;
}

// does an item belong in this filtered view (every filter key must match one of its values)
const inView = (view, data) => !view?.filter || Object.entries(view.filter).every(([k, vals]) => vals.includes(data[k]));
// new items start with the first value of each filter (e.g. category Music video, song type Love)
const viewDefaults = (view) => Object.fromEntries(Object.entries(view?.filter ?? {}).map(([k, vals]) => [k, vals[0]]));
// a copy of an item to fill in as a new one: same fields, title marked "(copy)", unique slugs suffixed so it saves
const duplicate = (type, data) => {
  const d = structuredClone(data);
  if (typeof d[type.titleField] === "string") d[type.titleField] += " (copy)";
  for (const f of type.fields) if (f.unique && typeof d[f.key] === "string") d[f.key] = `${d[f.key]}-copy`.slice(0, 80);
  return d;
};

function TypeManager({ typeName, type, view, siteUrl, canDelete, onPublish }) {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(() => (params.has("new") ? { data: viewDefaults(view) } : null)); // { id?, data, copyOf? }
  const [find, setFind] = useState("");
  const [drag, setDrag] = useState(null); // { id, over } while dragging a row
  const [error, setError] = useState("");

  const load = useCallback(() => api(`/admin/content/${typeName}`).then((d) => setItems(d.items), (e) => setError(e.message)), [typeName]);
  useEffect(() => {
    load();
  }, [load]);

  const all = items?.filter((i) => inView(view, i.data)) ?? [];
  const q = find.trim().toLowerCase();
  const shown = q ? all.filter((i) => String(i.data[type.titleField] ?? "").toLowerCase().includes(q)) : all;
  const close = () => {
    setEditing(null);
    if (params.has("new")) setParams({}, { replace: true });
  };
  const title = view?.label ?? type.label;

  if (!items) return <p className="muted">{error || "Loading…"}</p>;

  // single-item sections (New Release, Home Page Cards) open straight in the editor
  if (type.singleton) {
    return (
      <section>
        <p className="crumb">{view?.section}</p>
        <h1>{title}</h1>
        {type.help && <p className="muted">{type.help}</p>}
        <Editor key={items[0]?.id ?? "new"} typeName={typeName} type={type} initial={items[0] ?? { data: {} }} siteUrl={siteUrl} onSaved={load} onPublish={onPublish} />
      </section>
    );
  }

  if (editing) {
    return (
      <section>
        <button type="button" className="link" data-leave onClick={close}>
          ← Back to {title}
        </button>
        <h1>{editing.id ? `Edit: ${editing.data[type.titleField] ?? ""}` : editing.copyOf ? `Duplicate of “${editing.copyOf}”` : `Add to ${title}`}</h1>
        {editing.copyOf && <p className="muted">A new item, pre-filled from the original. Change what's different, then Save.</p>}
        <Editor
          typeName={typeName}
          type={type}
          view={view}
          initial={editing}
          siteUrl={siteUrl}
          onSaved={() => {
            close();
            load();
          }}
          onPublish={onPublish}
          onCancel={close}
        />
      </section>
    );
  }

  // new top-to-bottom order of the rows shown here; items outside this view keep their places
  const reorder = async (shownIds) => {
    const slots = items.map((i) => (shownIds.includes(i.id) ? null : i.id));
    let k = 0;
    const ids = slots.map((id) => id ?? shownIds[k++]);
    setItems(ids.map((id) => items.find((i) => i.id === id)));
    try {
      await api(`/admin/content/${typeName}/order`, { method: "PATCH", body: { ids } });
    } catch (e) {
      alert(e.message);
      load();
    }
  };
  const move = (index, dir) => {
    const ids = shown.map((i) => i.id);
    [ids[index], ids[index + dir]] = [ids[index + dir], ids[index]];
    reorder(ids);
  };
  const dropOn = (targetId) => {
    const ids = shown.map((i) => i.id).filter((id) => id !== drag.id);
    ids.splice(ids.indexOf(targetId) + (shown.findIndex((i) => i.id === drag.id) < shown.findIndex((i) => i.id === targetId) ? 1 : 0), 0, drag.id);
    setDrag(null);
    reorder(ids);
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
          {!q && shown.length > 1 && <p className="muted small">Drag a row by ⠿ (or use ↑ ↓) to change the order on the website.</p>}
        </div>
        <button type="button" className="btn gold" onClick={() => setEditing({ data: viewDefaults(view) })}>
          + Add new
        </button>
      </div>
      {all.length > 6 && (
        <input type="search" className="find" placeholder={`Search ${all.length} items`} aria-label={`Search ${title}`} value={find} onChange={(e) => setFind(e.target.value)} />
      )}
      {shown.length === 0 ? (
        <p className="muted card center">{q ? "Nothing found." : "Nothing here yet. Press “Add new”."}</p>
      ) : (
        <ul className="list">
          {shown.map((item, i) => {
            const thumb = thumbField && item.data[thumbField.key];
            return (
              <li
                key={item.id}
                className={`listItem${drag?.id === item.id ? " dragging" : ""}${drag?.over === item.id && drag.id !== item.id ? " dropTarget" : ""}`}
                draggable={!q && shown.length > 1}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  setDrag({ id: item.id });
                }}
                onDragOver={(e) => {
                  if (!drag) return;
                  e.preventDefault();
                  if (drag.over !== item.id) setDrag({ ...drag, over: item.id });
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (drag && drag.id !== item.id) dropOn(item.id);
                }}
                onDragEnd={() => setDrag(null)}
              >
                {!q && shown.length > 1 && (
                  <span className="dragHandle" aria-hidden="true" title="Drag to reorder">
                    ⠿
                  </span>
                )}
                <span className="thumb">{thumb ? <img src={imgUrl(thumb.src, siteUrl)} alt="" /> : null}</span>
                <span className="grow">
                  <button type="button" className="rowName" onClick={() => setEditing(item)}>
                    {item.data[type.titleField] || "(untitled)"}
                  </button>
                  <span className="muted small">{summary(type, item.data)}</span>
                </span>
                <span className="actions">
                  <button type="button" className="icon" aria-label="Move up" disabled={!!q || i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button type="button" className="icon" aria-label="Move down" disabled={!!q || i === shown.length - 1} onClick={() => move(i, 1)}>
                    ↓
                  </button>
                  <button type="button" className="btn small" onClick={() => setEditing(item)}>
                    Edit
                  </button>
                  <button type="button" className="btn small quiet" onClick={() => setEditing({ data: duplicate(type, item.data), copyOf: item.data[type.titleField] || "untitled" })}>
                    Duplicate
                  </button>
                  {canDelete && (
                    <button type="button" className="btn small quiet danger" onClick={() => remove(item)}>
                      Delete
                    </button>
                  )}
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

// The form's parts: the fields before the first `group` are always open, the others fold.
const partsOf = (fields) => {
  const parts = [{ fields: [] }];
  for (const f of fields) {
    if (f.group) parts.push({ title: f.group, fields: [] });
    const { title } = parts.at(-1);
    // "Films card: title" inside the part "Films card" is just "Title"
    const short = title && f.label.startsWith(`${title}: `) ? f.label.slice(title.length + 2) : f.label;
    parts.at(-1).fields.push({ ...f, label: short[0].toUpperCase() + short.slice(1) });
  }
  return parts.filter((p) => p.fields.length);
};
const filled = (v) => v !== undefined && v !== "" && v !== false && !(Array.isArray(v) && !v.length);

function Editor({ typeName, type, view, initial, siteUrl, onSaved, onCancel, onPublish }) {
  const [data, setData] = useState(initial.data ?? {});
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const set = (k, v) => {
    setData((d) => ({ ...d, [k]: v }));
    setDirty(true);
    setMsg(null);
  };
  // leaving with unsaved changes asks first
  useEffect(() => {
    if (!dirty) return;
    const unload = (e) => e.preventDefault();
    const click = (e) => {
      if (!e.target.closest?.("a[href]:not([target]), [data-leave]") || confirm("You have changes that are not saved. Leave without saving?")) return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);

  const save = async (e) => {
    e.preventDefault();
    const publish = e.nativeEvent.submitter?.value === "publish";
    setBusy(true);
    setMsg(null);
    // an empty page address is made from the title
    const body = { ...data };
    for (const f of type.fields) if (f.type === "slug" && !body[f.key]) body[f.key] = slugify(data[type.titleField]);
    try {
      const path = initial.id && !type.singleton ? `/admin/content/${typeName}/${initial.id}` : `/admin/content/${typeName}`;
      await api(path, { method: initial.id && !type.singleton ? "PUT" : "POST", body: { data: body } });
      setErrors({});
      setDirty(false);
      setMsg({ ok: publish ? "Saved." : "Saved. Press Publish to show it on the website." });
      onSaved?.();
      if (publish) onPublish();
    } catch (err) {
      setErrors(err.errors ?? {});
      setMsg({ error: err.message });
    } finally {
      setBusy(false);
    }
  };

  const field = (f) => (
    <Field
      key={f.key}
      f={view?.filter?.[f.key] && f.type === "select" ? { ...f, options: f.options.filter((o) => view.filter[f.key].includes(o.value)) } : f}
      value={data[f.key]}
      onChange={(v) => set(f.key, v)}
      error={errors[f.key]}
      siteUrl={siteUrl}
      suggestSlug={f.type === "slug" ? () => set(f.key, slugify(data[type.titleField])) : undefined}
    />
  );
  const parts = partsOf(type.fields);
  const pagePath = type.page?.replace(/:(\w+)/, (_, k) => initial.data?.[k] ?? "");

  return (
    <form className="form" onSubmit={save} noValidate>
      {parts.map((p, i) => {
        const bad = p.fields.some((f) => errors[f.key]);
        if (!p.title) {
          return (
            <div key="main" className="card part">
              {p.fields.map(field)}
            </div>
          );
        }
        return (
          // reopened when the save finds a mistake inside
          <details key={p.title + bad} className="card part" open={bad || i === 0}>
            <summary>
              {p.title}
              <span className={bad ? "err small" : "muted small"}>
                {bad ? "Please check" : `${p.fields.filter((f) => filled(data[f.key])).length} of ${p.fields.length} filled`}
              </span>
            </summary>
            {p.fields.map(field)}
          </details>
        );
      })}
      <div className="row formActions">
        <button className="btn gold" disabled={busy} value="publish">
          {busy ? "Saving…" : "Save & publish"}
        </button>
        <button className="btn" disabled={busy} value="save">
          Save only
        </button>
        {onCancel && (
          <button type="button" className="btn" data-leave onClick={onCancel}>
            Cancel
          </button>
        )}
        {pagePath && (initial.id || type.singleton) && (
          <a href={`${siteUrl}${pagePath}`} target="_blank" rel="noopener noreferrer" className="small">
            See this page on the website ↗
          </a>
        )}
        {dirty && !msg && <span className="waiting small">Not saved yet</span>}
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
    case "video":
      return (
        <div className="field">
          {label}
          <VideoInput value={value} onChange={onChange} siteUrl={siteUrl} />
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
      return <ListField f={f} value={value ?? []} onChange={onChange} siteUrl={siteUrl} label={label} help={help} />;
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

// A list inside a form. Rows with a picture or several fields fold to one line; short ones stay open.
function ListField({ f, value, onChange, siteUrl, label, help }) {
  const [open, setOpen] = useState(null);
  const folds = f.fields.length > 2;
  const imageKey = f.fields.find((x) => x.type === "image")?.key;
  const texts = f.fields.filter((x) => x.type === "text").map((x) => x.key);
  const swap = (i, j) => {
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    if (open === i) setOpen(j);
    else if (open === j) setOpen(i);
  };
  const remove = (i) => {
    if (Object.values(value[i]).some(filled) && !confirm(`Remove “${value[i][texts[0]] || "this row"}”?`)) return;
    onChange(value.filter((_, j) => j !== i));
    setOpen(null);
  };
  const fields = (row, i) =>
    f.fields.map((sf) => (
      <Field
        key={sf.key}
        f={{ ...sf, key: `${f.key}-${i}-${sf.key}` }}
        value={row[sf.key]}
        siteUrl={siteUrl}
        onChange={(v) => onChange(value.map((r, j) => (j === i ? { ...r, [sf.key]: v } : r)))}
      />
    ));
  return (
    <fieldset className="field listField">
      <legend>{label}</legend>
      {help}
      {value.map((row, i) => {
        const name = row[texts[0]] || `Row ${i + 1}`;
        return (
          <div key={i} className={folds ? "listRow folds" : "listRow"}>
            <div className="rowHead">
              {folds && (
                <button type="button" className="rowToggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                  {imageKey && <span className="thumb">{row[imageKey] && <img src={imgUrl(row[imageKey].src, siteUrl)} alt="" />}</span>}
                  <span className="grow">
                    <strong>{name}</strong>
                    <span className="muted small">{row[texts[1]]}</span>
                  </span>
                  <span className="small gold">{open === i ? "Close" : "Edit"}</span>
                </button>
              )}
              {!folds && fields(row, i)}
              <span className="actions">
                <button type="button" className="icon" aria-label={`Move ${name} up`} disabled={i === 0} onClick={() => swap(i, i - 1)}>
                  ↑
                </button>
                <button type="button" className="icon" aria-label={`Move ${name} down`} disabled={i === value.length - 1} onClick={() => swap(i, i + 1)}>
                  ↓
                </button>
                <button type="button" className="icon" aria-label={`Remove ${name}`} onClick={() => remove(i)}>
                  ×
                </button>
              </span>
            </div>
            {folds && open === i && <div className="rowBody">{fields(row, i)}</div>}
          </div>
        );
      })}
      <button
        type="button"
        className="btn small add"
        onClick={() => {
          onChange([...value, {}]);
          setOpen(value.length);
        }}
      >
        + Add another
      </button>
    </fieldset>
  );
}

// The uploaded video with a player, or an upload button with progress.
function VideoInput({ value, onChange, siteUrl }) {
  const [pct, setPct] = useState(null);
  const [error, setError] = useState("");
  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setPct(0);
    try {
      onChange(await uploadVideo(file, setPct));
    } catch (err) {
      setError(`${file.name}: ${err.message}`);
    } finally {
      setPct(null);
    }
  };
  if (value?.src) {
    return (
      <div className="imgBox">
        <video src={imgUrl(value.src, siteUrl)} controls preload="metadata" className="videoPreview" />
        <button type="button" className="btn small danger" onClick={() => onChange(undefined)}>
          Remove
        </button>
      </div>
    );
  }
  return (
    <div className="imgBox empty">
      <label className="btn small">
        {pct != null ? `Uploading… ${pct}%` : "Upload video"}
        <input type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" hidden onChange={pick} disabled={pct != null} />
      </label>
      {pct != null && (
        <span className="progress" role="progressbar" aria-label="Uploading video" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${pct}%` }} />
        </span>
      )}
      <span className="hint">MP4, MOV or WebM, up to 200 MB. Keep this page open until it finishes.</span>
      {error && <span className="err small">{error}</span>}
    </div>
  );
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

  const upload = (text) => (
    <label className="btn small">
      {busy ? "Uploading…" : text}
      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple={multiple} hidden onChange={pick} disabled={busy} />
    </label>
  );

  if (value?.src) {
    return (
      <div className="imgBox">
        <img src={imgUrl(value.src, siteUrl)} alt="" />
        <input aria-label="Image description (alt text)" placeholder="Describe the image (for screen readers & SEO)" value={value.alt ?? ""} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
        <div className="row">
          {upload("Change picture")}
          <button type="button" className="btn small danger" onClick={() => onChange(undefined)}>
            Remove
          </button>
        </div>
        {error && <span className="err small">{error}</span>}
      </div>
    );
  }
  return (
    <div className="imgBox empty">
      {upload(multiple ? "+ Upload images" : "Upload image")}
      <span className="hint">JPG, PNG, WebP, AVIF or GIF, up to 8 MB.</span>
      {error && <span className="err small">{error}</span>}
    </div>
  );
}
