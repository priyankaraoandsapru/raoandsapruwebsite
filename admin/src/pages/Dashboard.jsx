import { useEffect, useState } from "react";
import { api } from "../api.js";

const nf = new Intl.NumberFormat("en-IN");

// Website analytics: people vs crawlers, recorded server-side on every page request.
export function Dashboard() {
  const [days, setDays] = useState(30);
  const [a, setA] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setA(null);
    api(`/admin/analytics?days=${days}`).then(setA, (e) => setError(e.message));
  }, [days]);

  return (
    <section>
      <div className="row between">
        <h1>Dashboard</h1>
        <label className="row small">
          Period
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={1}>Last 24 hours</option>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 12 months</option>
          </select>
        </label>
      </div>
      {error && <p className="err">{error}</p>}
      {!a ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <div className="tiles">
            <Tile label="Page views (people)" value={a.views} />
            <Tile label="Unique visitors" value={a.visitors} note="Counted per day; no cookies or IPs stored." />
            <Tile label="Crawler visits" value={a.crawls} note="Google, Bing, AI crawlers and others." />
          </div>

          <div className="grid2">
            <div className="card">
              <h2>People: page views per day</h2>
              <Bars rows={a.byDay} valueKey="views" unit="page views" />
            </div>
            <div className="card">
              <h2>Crawlers: visits per day</h2>
              <Bars rows={a.byDay} valueKey="crawls" unit="crawler visits" />
            </div>
          </div>

          <div className="grid2">
            <RankList title="Most visited pages" rows={a.pages} />
            <RankList title="Which crawlers" rows={a.bots} />
            <RankList title="Where visitors come from" rows={a.referrers} empty="No referring sites yet (direct visits only)." />
            <RankList title="Countries" rows={a.countries} empty="Country data appears once the site runs on Vercel." />
          </div>
        </>
      )}
    </section>
  );
}

function Tile({ label, value, note }) {
  return (
    <div className="card tile">
      <span className="tileLabel">{label}</span>
      <span className="tileValue">{nf.format(value)}</span>
      {note && <span className="hint">{note}</span>}
    </div>
  );
}

// Single-series daily columns: one hue, 4px rounded tops on the baseline, recessive grid, hover tooltip, table view.
function Bars({ rows, valueKey, unit }) {
  const [hover, setHover] = useState(null);
  if (!rows.length) return <p className="muted small">No data for this period yet.</p>;
  const W = 600;
  const H = 180;
  const pad = { l: 36, b: 22, t: 10 };
  const max = Math.max(1, ...rows.map((r) => r[valueKey]));
  const step = (W - pad.l) / rows.length;
  const bw = Math.max(2, Math.min(28, step - 2)); // 2px surface gap between bars
  const y = (v) => H - pad.b - (v / max) * (H - pad.b - pad.t);
  const ticks = [0, Math.round(max / 2), max];
  const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const labelIdx = new Set([0, Math.floor(rows.length / 2), rows.length - 1]);

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${unit} per day`} onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W} y1={y(t)} y2={y(t)} className="grid" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="axis">
              {nf.format(t)}
            </text>
          </g>
        ))}
        {rows.map((r, i) => {
          const x = pad.l + i * step + (step - bw) / 2;
          const h = H - pad.b - y(r[valueKey]);
          return (
            <g key={r.day} onMouseEnter={() => setHover(i)}>
              <rect x={pad.l + i * step} y={pad.t} width={step} height={H - pad.b - pad.t} fill="transparent" />
              {h > 0 && <path className={hover === i ? "bar on" : "bar"} d={`M${x},${H - pad.b} v${-Math.max(0, h - 4)} q0,-4 4,-4 h${bw - 8} q4,0 4,4 v${Math.max(0, h - 4)} z`} />}
              {labelIdx.has(i) && (
                <text x={x + bw / 2} y={H - 6} textAnchor="middle" className="axis">
                  {fmt(r.day)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <p className="tooltip small">
          <strong>{fmt(rows[hover].day)}</strong>: {nf.format(rows[hover][valueKey])} {unit}
        </p>
      )}
      <details className="small">
        <summary>Show as table</summary>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>{unit}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.day}>
                <td>{r.day}</td>
                <td>{nf.format(r[valueKey])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

// Ranked bar list: name, count, and a proportional bar (single hue).
function RankList({ title, rows, empty = "No data for this period yet." }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <div className="card">
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="muted small">{empty}</p>
      ) : (
        <ol className="rank">
          {rows.map((r) => (
            <li key={r.name}>
              <span className="rankName" title={r.name}>
                {r.name}
              </span>
              <span className="rankVal">{nf.format(r.n)}</span>
              <span className="rankBar" style={{ width: `${(r.n / max) * 100}%` }} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
