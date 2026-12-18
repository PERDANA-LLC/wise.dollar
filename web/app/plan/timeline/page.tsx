"use client";
import { useState } from "react";
import { usePlan } from "@/components/PlanProvider";
import { Disclaimer, NetWorthChart, Verses } from "@/components/ui";
import { dateAfter, money, pathInfo, short, verses } from "@/lib/engine";

export default function Timeline() {
  const { i, c } = usePlan();
  const h = Math.max(1, Math.round(i.horizonYears));
  const [year, setYear] = useState(10);
  const y = Math.min(year, h);
  const rows = [...c.results].sort((a, b) => b.points[y].netWorth - a.points[y].netWorth);
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.points[y].netWorth)));
  return (
    <>
      <h1>What-if timeline</h1>
      <p className="muted">Slide to any year and see where each path stands. Same math as the comparison, just a different view.</p>
      <div className="card">
        <label className="field"><span>Year</span>
          <input type="range" min={1} max={h} value={y} onChange={(e) => setYear(Number(e.target.value))} style={{ flex: 1, width: "auto" }} />
          <b style={{ fontSize: 26, width: 50, textAlign: "right" }}>{y}</b></label>
        <div className="btnrow" style={{ marginBottom: 10 }}>
          {[1, 5, 10, 20, 30].filter((v) => v <= h).map((v) => <button key={v} className="btn small ghost" onClick={() => setYear(v)}>Year {v}</button>)}
        </div>
        <NetWorthChart c={c} marker={y} />
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <b>At year {y} ({dateAfter(y * 12)})</b>
        <div style={{ margin: "12px 0" }}>
          {rows.map((r) => { const p = pathInfo(r.path), v = r.points[y].netWorth; return (
            <div key={r.path} style={{ display: "grid", gridTemplateColumns: "220px 1fr 80px", gap: 10, alignItems: "center", margin: "6px 0" }}>
              <span>{p.letter}. {p.name}</span>
              <div className="bar" style={{ height: 18 }}><div style={{ width: `${(Math.max(0, v) / max) * 100}%`, background: p.color }} /></div>
              <b style={{ textAlign: "right" }}>{short(v)}</b>
            </div>
          ); })}
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="t">
            <thead><tr><th>Path</th><th>Loan paid down</th><th>Savings</th><th>Other debt</th><th>Can reach now</th><th>Mortgage</th></tr></thead>
            <tbody>{rows.map((r) => { const p = r.points[y], paid = r.payoffMonth !== null && r.payoffMonth <= y * 12; return (
              <tr key={r.path}><td>{pathInfo(r.path).letter}. {pathInfo(r.path).name}</td><td>{money(p.homeEquity)}</td><td>{money(p.savings)}</td>
                <td>{money(p.otherDebt)}</td><td>{money(p.liquid)}</td><td style={{ color: paid ? "var(--green)" : undefined }}>{paid ? "Paid off" : "Paying"}</td></tr>
            ); })}</tbody>
          </table>
        </div>
      </div>
      <Verses list={verses.diligent} note="Steady, patient saving beats a hasty grab. Look at the long line, not one year." />
      <Disclaimer />
    </>
  );
}
