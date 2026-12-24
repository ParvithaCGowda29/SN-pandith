import { Fragment, useMemo, useState } from "react";
import "./ErpRecord.css";

// The right pane is an ERP record, not a chat answer: real columns, real rows,
// a search and status filters, and a sign-off block at the foot. Rows carry the
// step that produces them, so the record fills as the agent's steps complete.
import { RECORDS } from "../data";

type Phase = "idle" | "running" | "review" | "done";

// Long text columns wrap; everything else stays on one line like an ERP grid.
const WRAP = new Set(["Type", "Pack", "Product", "Item", "Owner"]);
const DASH = "-";

export function ErpRecord({ agentNo, revealed, phase, onAsk }: { agentNo: number; revealed: number; phase: Phase; onAsk?: (q: string) => void }) {
  const rec = RECORDS[agentNo];
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const openParam = new URLSearchParams(location.search).get("open");
  const [openRow, setOpenRow] = useState<number | null>(openParam === null ? null : Number(openParam));

  const statusCol = rec ? rec.columns.length - 1 : 0;
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    rec?.rows.forEach(r => { const s = r.cells[statusCol]; c[s] = (c[s] ?? 0) + 1; });
    return c;
  }, [rec, statusCol]);
  if (!rec) return null;

  const q = query.trim().toLowerCase();
  const rows = rec.rows
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => filter === "All" || r.cells[statusCol] === filter)
    .filter(({ r }) => !q || r.cells.some(c => c.toLowerCase().includes(q)));

  const atRest = phase === "idle";
  const signedOff = phase === "done";

  return (
    <div className="erp">
      <div className="erp-h">
        <div className="erp-t">
          <h3>{rec.title}</h3>
          <div className="erp-s">{rec.subtitle}</div>
        </div>
      </div>

      <div className="erp-bar">
        <label className="erp-search">
          <span className="erp-search-ico" aria-hidden="true">⌕</span>
          <input value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && query.trim()) onAsk?.(`Find everything we hold for ${query.trim()} and tell me what is missing.`); }}
            placeholder="Search a batch, a document or a supplier" aria-label="Search a batch, a document or a supplier" />
        </label>
        <div className="erp-recent">
          <span className="erp-recent-l">Recent</span>
          {rec.recent.map(b => (
            <button key={b} type="button" className="erp-batch" onClick={() => {
              setQuery(b);
              onAsk?.(`Find everything we hold for ${b} and tell me what is missing before release.`);
            }}>{b}</button>
          ))}
        </div>
        <div className="erp-filters" role="group" aria-label="Filter the record by status">
          <button type="button" className={"erp-chip" + (filter === "All" ? " on" : "")} onClick={() => setFilter("All")}>All {rec.rows.length}</button>
          {Object.entries(counts).map(([s, n]) => (
            <button key={s} type="button" className={"erp-chip" + (filter === s ? " on" : "")} onClick={() => setFilter(s)}>{s} {n}</button>
          ))}
        </div>
      </div>

      <div className="erp-body">
      <div className="erp-scroll">
        <table className="erp-table">
          <thead>
            <tr>{rec.columns.map((c, i) => <th key={c} className={(i === statusCol ? "st" : "") + (WRAP.has(c) ? " wrap" : "")}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {!atRest && rows.map(({ r, i }) => {
              const on = phase !== "running" || r.stage <= revealed;
              const open = openRow === i;
              return (
                <Fragment key={i}>
                  <tr className={"erp-row" + (on ? (phase === "running" && r.stage === revealed ? " fresh" : "") : " pending") + (open ? " open" : "")}
                      onClick={() => setOpenRow(open ? null : i)} tabIndex={0} role="button" aria-expanded={open}
                      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpenRow(open ? null : i); } }}>
                    {r.cells.map((cell, ci) => (
                      <td key={ci} className={(ci === statusCol ? "st" : "") + (WRAP.has(rec.columns[ci]) ? " wrap" : "")}>
                        {ci === statusCol ? <span className={"pill " + pillClass(cell)}>{cell}</span> : cell}
                      </td>
                    ))}
                  </tr>
                </Fragment>
              );
            })}
            {atRest && (
              <tr><td colSpan={rec.columns.length} className="erp-none">Nothing has been pulled for this batch yet.</td></tr>
            )}
            {!atRest && rows.length === 0 && (
              <tr><td colSpan={rec.columns.length} className="erp-none">No rows match.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {openRow !== null && rec.rows[openRow] && (
        <div className="erp-drawer" role="region" aria-label={`Record detail for ${rec.rows[openRow].cells[0]}`}>
          <div className="erp-drawer-h">
            <span>{rec.rows[openRow].cells[0]} · {rec.rows[openRow].cells[1]}</span>
            <button type="button" className="erp-drawer-x" onClick={() => setOpenRow(null)} aria-label="Close record detail">×</button>
          </div>
          <div className="erp-drawer-grid">
            {(rec.rows[openRow].detail ?? fallbackDetail(rec.rows[openRow].cells, rec.columns)).map(d => (
              <div className="erp-detail-r" key={d.k}><span className="k">{d.k}</span><span className="v">{d.v}</span></div>
            ))}
          </div>
        </div>
      )}
      </div>

      <div className="erp-sign">
        <div className="erp-sign-h">Sign-off</div>
        {rec.signoff.map(s => {
          let v = DASH;
          if (s.role === "Prepared by" && !atRest) v = s.who;
          if (s.role === "Checked by" && signedOff) v = s.who;
          if (s.role === "Approved by") v = signedOff ? `${s.who} - approved` : phase === "review" ? "Pending - your approval" : DASH;
          return (
            <div className="erp-sign-r" key={s.role}>
              <span className="k">{s.role}</span>
              <span className={"v" + (v === DASH ? " dash" : "")}>{v}</span>
            </div>
          );
        })}
        <div className="erp-sign-r">
          <span className="k">Filed on</span>
          <span className={"v" + (signedOff ? "" : " dash")}>{signedOff ? "24 Dec 2026, 3:12 pm" : DASH}</span>
        </div>
      </div>
    </div>
  );
}

function fallbackDetail(cells: string[], columns: string[]) {
  return columns.slice(0, 3).map((c, i) => ({ k: c, v: cells[i] ?? DASH }));
}

function pillClass(s: string) {
  const t = s.toLowerCase();
  if (t.includes("missing") || t.includes("expired") || t.includes("overdue") || t.includes("deviation") || t.includes("quarantine")) return "bad";
  if (t.includes("pending") || t.includes("progress") || t.includes("process") || t.includes("await") || t.includes("near") || t.includes("due") || t.includes("hold") || t.includes("review")) return "warn";
  if (t.includes("released") || t.includes("force") || t.includes("stock") || t.includes("closed")) return "ok";
  return "mut";
}
