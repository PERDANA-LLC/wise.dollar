"use client";
import { usePlan } from "@/components/PlanProvider";
import { Disclaimer, Num, Stat, Verses } from "@/components/ui";
import { dateAfter, debtPlan, duration, grade, gradeColor, gradeLabel, gradeReason, money, mortgagePayment, pct, purposes, verses,
  type Debt, type DebtOrder, type DebtPurpose, type Grade } from "@/lib/engine";
import { useRouter } from "next/navigation";

export default function Debts() {
  const { i, set } = usePlan();
  const router = useRouter();
  const upd = (id: string, p: Partial<Debt>) => set({ debts: i.debts.map((d) => (d.id === id ? { ...d, ...p } : d)) });
  const withExtra = debtPlan(i.debts, i.extra, i.debtOrder), mins = debtPlan(i.debts, 0, i.debtOrder);
  const mg = grade(i, i.rate, "holdsValue");
  return (
    <>
      <h1>Debt check</h1>
      <p className="muted">List every debt. Wise Dollar sorts each one as good, gray or bad by its rate and what it paid for.</p>
      <div className="stats">
        {(["bad", "gray", "good"] as Grade[]).map((g) => {
          const list = i.debts.filter((d) => grade(i, d.apr, d.purpose) === g), mort = mg === g ? i.balance : 0, n = list.length + (mort ? 1 : 0);
          return <Stat key={g} label={gradeLabel[g]} value={money(list.reduce((x, d) => x + d.balance, 0) + mort)} color={gradeColor[g]} note={`${n} debt${n === 1 ? "" : "s"}`} />;
        })}
      </div>
      <div className="card fields">
        <Num label="Good below" post="%" value={i.goodCut} onChange={(v) => set({ goodCut: v })} width={60} />
        <Num label="Bad above" post="%" value={i.badCut} onChange={(v) => set({ badCut: v })} width={60} />
        <label className="field"><span className="l">Payoff order</span>
          <select value={i.debtOrder} onChange={(e) => set({ debtOrder: e.target.value as DebtOrder })} style={{ width: 280 }}>
            <option value="avalanche">Avalanche (highest rate first)</option><option value="snowball">Snowball (smallest balance first)</option></select></label>
        <p className="muted" style={{ fontSize: 13, margin: 0 }}>The cutoffs follow today's safe rates (high-yield savings 4.70%, T-bills about 4.5%). Change them any time.</p>
      </div>

      <h2>Your debts</h2>
      <div className="card rows" style={{ overflowX: "auto" }}>
        <div className="row" style={{ marginBottom: 8 }}>
          <span><span className="tag" style={{ background: gradeColor[mg] }}>{mg.toUpperCase()}</span> <b>Mortgage</b> <span className="muted">{money(i.balance)} at {pct(i.rate)}, payment {money(mortgagePayment(i))}</span></span>
          <span className="muted" style={{ fontSize: 14 }}>{mg === "gray" ? "Gray zone: decide with the comparison" : gradeLabel[mg]}</span>
        </div>
        {i.debts.map((d) => { const g = grade(i, d.apr, d.purpose); return (
          <div key={d.id} style={{ borderTop: "1px solid var(--line)", paddingTop: 6, minWidth: 760 }}>
            <div className="r" style={{ gridTemplateColumns: "56px 1fr 100px 70px 90px 210px 30px" }}>
              <span className="tag" style={{ background: gradeColor[g], textAlign: "center" }}>{g.toUpperCase()}</span>
              <input value={d.name} onChange={(e) => upd(d.id, { name: e.target.value })} aria-label="Name" />
              <input inputMode="decimal" value={d.balance} onChange={(e) => upd(d.id, { balance: parseFloat(e.target.value) || 0 })} aria-label="Balance" title="Balance ($)" />
              <input inputMode="decimal" value={d.apr} onChange={(e) => upd(d.id, { apr: parseFloat(e.target.value) || 0 })} aria-label="APR" title="APR (%)" />
              <input inputMode="decimal" value={d.minPayment} onChange={(e) => upd(d.id, { minPayment: parseFloat(e.target.value) || 0 })} aria-label="Minimum payment" title="Minimum payment ($)" />
              <select value={d.purpose} onChange={(e) => upd(d.id, { purpose: e.target.value as DebtPurpose })}>{purposes.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
              <button className="link" title="Remove" onClick={() => set({ debts: i.debts.filter((x) => x.id !== d.id) })}>🗑</button>
            </div>
            <p className="muted" style={{ fontSize: 13, margin: "0 0 6px 64px" }}>Balance $, APR %, minimum $ · {gradeReason(i, d)}</p>
          </div>
        ); })}
        <button className="btn small ghost" onClick={() => set({ debts: [...i.debts, { id: Math.random().toString(36).slice(2, 9), name: "New debt", balance: 0, apr: 0, minPayment: 0, purpose: "spending" }] })}>+ Add debt</button>
      </div>

      <h2>Payoff plan for your other debts</h2>
      <div className="card">
        {i.debts.length === 0 ? <p>No other debts. Well done.</p> : <>
          <div className="stats" style={{ marginTop: 0 }}>
            <Stat label="Minimums only" value={mins.months !== null ? duration(mins.months) : "never"} note={`interest ${money(mins.interest)}`} />
            <Stat label={`With ${money(i.extra)} extra a month`} value={withExtra.months !== null ? duration(withExtra.months) : "never"} color="#1f9d55" note={`interest ${money(withExtra.interest)}`} />
            <Stat label="Interest saved" value={money(Math.max(0, mins.interest - withExtra.interest))} color="#1f9d55" />
          </div>
          {withExtra.order.map((o, k) => <div key={o.name} className="row"><span>{k + 1}. {o.name}</span><span className="muted">paid off {dateAfter(o.month)}</span></div>)}
          <p className="muted" style={{ fontSize: 14 }}>When one debt is gone, its payment rolls to the next. After the last one, the whole amount can go to the mortgage (Path N in the comparison).</p>
          <button className="btn small" onClick={() => { if (!i.enabledPaths.includes("N")) set({ enabledPaths: [...i.enabledPaths, "N"] }); router.push("/plan/compare"); }}>Compare “debt first” with the other paths</button>
        </>}
      </div>
      <Verses list={verses.debt} note="Even “good” debt is a servant's yoke. Use the list above to plan your way out of it." />
      <Disclaimer />
    </>
  );
}
