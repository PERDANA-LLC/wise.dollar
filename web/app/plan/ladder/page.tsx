"use client";
import Link from "next/link";
import { usePlan } from "@/components/PlanProvider";
import { Disclaimer, Num, Verses } from "@/components/ui";
import { dateAfter, duration, essentialMonthly, ladder, money, surplus, verses } from "@/lib/engine";

export default function Ladder() {
  const { i, set } = usePlan();
  const { steps } = ladder(i);
  const next = steps.find((s) => !s.done);
  const s = surplus(i);
  return (
    <>
      <h1>Next-dollar ladder</h1>
      <p className="muted">A common order to check before the comparison, with your own numbers. Not advice; change any step to fit your family.</p>
      <div className="card">
        <div className="fields">
          <Num label="Monthly extra" pre="$" value={i.extra} onChange={(v) => set({ extra: v })} />
          <Num label="Emergency fund saved now" pre="$" value={i.emergencySaved} onChange={(v) => set({ emergencySaved: v })} />
          <Num label="Small emergency fund goal" pre="$" value={i.starterGoal} onChange={(v) => set({ starterGoal: v })} />
          <Num label="Full fund: months of costs" value={i.emergencyMonths} onChange={(v) => set({ emergencyMonths: v })} width={60} help="3 to 6 months is common" />
          <Num label="401(k) needed for full match" pre="$" post="/mo" value={i.matchGapMonthly} onChange={(v) => set({ matchGapMonthly: v })} width={80} help="0 if you already get the full match" />
          <Num label="HSA/Roth monthly goal" pre="$" value={i.hsaRothMonthlyGoal} onChange={(v) => set({ hsaRothMonthlyGoal: v })} width={80} />
          <label className="check"><input type="checkbox" checked={i.hsaRothEligible} onChange={(e) => set({ hsaRothEligible: e.target.checked })} /> Eligible for HSA or Roth IRA</label>
          <label className="check"><input type="checkbox" checked={i.hsaRothDone} onChange={(e) => set({ hsaRothDone: e.target.checked })} /> Already funding HSA/Roth</label>
        </div>
        <div className="btnrow">
          {s > 0 && <button className="btn small ghost" onClick={() => set({ extra: Math.round(s) })}>Use cash flow surplus ({money(s)})</button>}
          <span className="muted" style={{ fontSize: 14 }}>Living costs used: {money(essentialMonthly(i))}/mo from Cash flow</span>
        </div>
      </div>
      {next && <p className="headline" style={{ color: "var(--accent)", margin: "18px 0" }}>➡️ Your next dollar goes to step {next.id}: {next.title.toLowerCase()}</p>}
      <div className="grid">
        {steps.map((st) => (
          <Link key={st.id} href={st.href} className="card step">
            <span className={`n ${st.done ? "done" : st.id === next?.id ? "next" : ""}`}>{st.done ? "✓" : st.id}</span>
            <span style={{ flex: 1 }}><b>{st.title}</b><br /><span className="muted">{st.detail}</span></span>
            <span style={{ textAlign: "right", minWidth: 150 }}>
              {!st.done && st.months !== null && st.months > 0 ? <><b>about {duration(st.months)}</b><br /><small className="muted">done by {dateAfter(st.startMonth + st.months)}</small></>
                : !st.done && st.months === null && [1, 3, 4].includes(st.id) ? <small style={{ color: "var(--red)" }}>needs more monthly money</small>
                : !st.done && (st.id === 2 || st.id === 5) ? <small className="muted">ongoing</small>
                : st.id === 6 ? <small className="muted">from {dateAfter(st.startMonth)}</small> : null}
            </span>
          </Link>
        ))}
      </div>
      <Verses list={[...verses.ant, ...verses.saving]} note="Store up in summer like the ant: a small fund first, then a full one, before chasing returns." />
      <Disclaimer />
    </>
  );
}
