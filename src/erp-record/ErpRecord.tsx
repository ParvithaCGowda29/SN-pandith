import { useMemo, useState } from "react";
import "./ErpRecord.css";

// The right pane is an ERP record, not a chat answer: real columns, real rows,
// filterable, with a sign-off block at the foot. Rows carry the step that
// produces them, so the record fills as the agent's steps complete.
import { RECORDS } from "../data";

type Phase = "idle" | "running" | "review" | "done";

// Long text columns wrap; everything else stays on one line like an ERP grid.
const WRAP = new Set(["Type", "Pack", "Product", "Item", "Owner"]);

export function ErpRecord({ agentNo, revealed, phase }: { agentNo: number; revealed: number; phase: Phase }) {
  const rec = RECORDS[agentNo];
  const [filter, setFilter] = useState("All");
  const statuses = useMemo(() => {
    if (!rec) return ["All"];
    const col = rec.columns.length - 1;
    return ["All", ...Array.from(new Set(rec.rows.map(r => r.cells[col])))];
  }, [rec]);
  if (!rec) return null;
  const statusCol = rec.columns.length - 1;
  const rows = rec.rows.filter(r => filter === "All" || r.cells[statusCol] === filter);
  const signedOff = phase === "done";

  return (
    <div className="erp">
      <div className="erp-h">
        <div className="erp-t">
          <h3>{rec.title}</h3>
          <div className="erp-s">{rec.subtitle}</div>
        </div>
        <div className="erp-filters" role="group" aria-label="Filter the record by status">
          {statuses.map(s => (
            <button key={s} type="button" className={"erp-chip" + (filter === s ? " on" : "")} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      <div className="erp-scroll">
        <table className="erp-table">
          <thead>
            <tr>{rec.columns.map((c, i) => <th key={c} className={(i === statusCol ? "st" : "") + (WRAP.has(c) ? " wrap" : "")}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => {
              const on = r.stage <= revealed;
              return (
                <tr key={ri} className={on ? (phase === "running" && r.stage === revealed ? "fresh" : "") : "pending"}>
                  {r.cells.map((cell, ci) => (
                    <td key={ci} className={(ci === statusCol ? "st" : "") + (WRAP.has(rec.columns[ci]) ? " wrap" : "")}>
                      {ci === statusCol ? <span className={"pill " + pillClass(cell)}>{cell}</span> : cell}
                    </td>
                  ))}
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td colSpan={rec.columns.length} className="erp-none">No rows with that status.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="erp-sign">
        <div className="erp-sign-h">Sign-off</div>
        {rec.signoff.map(s => (
          <div className="erp-sign-r" key={s.role}>
            <span className="k">{s.role}</span>
            <span className="v">
              {s.role === "Approved by"
                ? signedOff ? `${s.who} - approved` : phase === "review" ? "Pending - your approval" : "Not started"
                : s.who}
            </span>
          </div>
        ))}
        <div className="erp-sign-r">
          <span className="k">Filed on</span>
          <span className="v">{signedOff ? "24 Dec 2026, 3:12 pm" : "On approval"}</span>
        </div>
      </div>
    </div>
  );
}

function pillClass(s: string) {
  const t = s.toLowerCase();
  if (t.includes("missing") || t.includes("expired") || t.includes("overdue") || t.includes("deviation") || t.includes("quarantine")) return "bad";
  if (t.includes("pending") || t.includes("progress") || t.includes("process") || t.includes("await") || t.includes("near") || t.includes("due") || t.includes("hold") || t.includes("review")) return "warn";
  if (t.includes("released") || t.includes("force") || t.includes("stock") || t.includes("closed")) return "ok";
  return "mut";
}
