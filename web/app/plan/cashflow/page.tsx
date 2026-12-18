"use client";
import Link from "next/link";
import { useState } from "react";
import { usePlan } from "@/components/PlanProvider";
import { Disclaimer, Stat, Verses } from "@/components/ui";
import { freqs, kinds, money, monthlyExpenses, monthlyIncome, monthlyOf, pct, short, spent, surplus, verses,
  type BudgetStyle, type Expense, type ExpenseKind, type Freq, type Income } from "@/lib/engine";

const uid = () => Math.random().toString(36).slice(2, 9);

export default function CashFlow() {
  const { i, set } = usePlan();
  const inc = monthlyIncome(i), out = monthlyExpenses(i), s = surplus(i);
  const updInc = (id: string, p: Partial<Income>) => set({ incomes: i.incomes.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  const updExp = (id: string, p: Partial<Expense>) => set({ expenses: i.expenses.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  const sinking = i.expenses.filter((e) => e.freq === "yearly");
  const fc = forecast(i.incomes, out);
  return (
    <>
      <h1>Cash flow and budget</h1>
      <p className="muted">Where your extra dollars come from. Income minus everything that goes out, including money saved monthly for yearly bills.</p>
      <div className="stats">
        <Stat label="Monthly income" value={money(inc)} color="#2b59c3" />
        <Stat label="Monthly spending and saving" value={money(out)} />
        <Stat label={s >= 0 ? "Monthly surplus" : "Monthly shortfall"} value={money(s)} color={s >= 0 ? "#1f9d55" : "#c0392b"} />
      </div>
      {s > 0 ? (
        <div className="card row"><span>📨 Send my surplus: use {money(s)} a month as the extra in the ladder and comparison.</span>
          <Link href="/plan/compare" className="btn small" onClick={() => set({ extra: Math.round(s) })}>Send to comparison</Link></div>
      ) : s < 0 ? (
        <div className="card"><b style={{ color: "var(--red)" }}>You are short {money(-s)} a month. Top places to cut:</b>
          <ul>{i.expenses.filter((e) => e.kind === "wants").sort((a, b) => monthlyOf(b) - monthlyOf(a)).slice(0, 3).map((e) => <li key={e.id}>{e.name}: {money(monthlyOf(e))} a month</li>)}</ul></div>
      ) : null}

      <h2>Income</h2>
      <div className="card rows">
        {i.incomes.map((x) => (
          <div key={x.id} className="r" style={{ gridTemplateColumns: "1fr 110px 150px 100px 30px" }}>
            <input value={x.name} onChange={(e) => updInc(x.id, { name: e.target.value })} />
            <input inputMode="decimal" value={x.amount} onChange={(e) => updInc(x.id, { amount: parseFloat(e.target.value) || 0 })} />
            <select value={x.freq} onChange={(e) => updInc(x.id, { freq: e.target.value as Freq })}>{freqs.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select>
            <span className="muted" style={{ textAlign: "right" }}>{money(monthlyOf(x))}/mo</span>
            <button className="link" title="Remove" onClick={() => set({ incomes: i.incomes.filter((y) => y.id !== x.id) })}>🗑</button>
          </div>
        ))}
        <button className="btn small ghost" onClick={() => set({ incomes: [...i.incomes, { id: uid(), name: "New income", amount: 0, freq: "monthly" }] })}>+ Add income</button>
        {i.incomes.some((x) => x.freq === "biweekly") && <p className="muted" style={{ fontSize: 14 }}>Paid every 2 weeks? Two months a year have three paychecks. That bonus money shows in the 12-month forecast below.</p>}
      </div>

      <h2>Spending, giving and saving</h2>
      <div className="card rows" style={{ overflowX: "auto" }}>
        {i.expenses.map((x) => (
          <div key={x.id} className="r" style={{ gridTemplateColumns: "12px 1fr 100px 140px 140px 90px 30px", minWidth: 680 }}>
            <span className="dot" style={{ background: kinds.find((k) => k.id === x.kind)!.color }} />
            <input value={x.name} onChange={(e) => updExp(x.id, { name: e.target.value })} />
            <input inputMode="decimal" value={x.amount} onChange={(e) => updExp(x.id, { amount: parseFloat(e.target.value) || 0 })} />
            <select value={x.freq} onChange={(e) => updExp(x.id, { freq: e.target.value as Freq })}>{freqs.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select>
            <select value={x.kind} onChange={(e) => updExp(x.id, { kind: e.target.value as ExpenseKind })}>{kinds.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</select>
            <span className="muted" style={{ textAlign: "right" }}>{money(monthlyOf(x))}/mo</span>
            <button className="link" title="Remove" onClick={() => set({ expenses: i.expenses.filter((y) => y.id !== x.id) })}>🗑</button>
          </div>
        ))}
        <button className="btn small ghost" onClick={() => set({ expenses: [...i.expenses, { id: uid(), name: "New expense", amount: 0, freq: "monthly", kind: "needs" }] })}>+ Add expense</button>
      </div>

      <div className="grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <b>Budget style</b>
          <div className="tabs">
            {([["503020", "50/30/20"], ["zero", "Zero-based"], ["giveSaveLive", "Give, save, live"]] as [BudgetStyle, string][]).map(([id, l]) =>
              <a key={id} href="#" className={i.budgetStyle === id ? "on" : ""} onClick={(e) => { e.preventDefault(); set({ budgetStyle: id }); }}>{l}</a>)}
          </div>
          {i.budgetStyle === "503020" && <>
            <Bucket name="Needs" amount={spent(i, "needs")} target={50} income={inc} color="#2b59c3" over />
            <Bucket name="Wants (and giving)" amount={spent(i, "wants") + spent(i, "giving")} target={30} income={inc} color="#e67e22" over />
            <Bucket name="Savings and debt (incl. surplus)" amount={spent(i, "savings") + spent(i, "debt") + Math.max(0, s)} target={20} income={inc} color="#1f9d55" />
            <p className="muted" style={{ fontSize: 13 }}>Debt minimums count with savings here, as in the classic 50/30/20 rule.</p>
          </>}
          {i.budgetStyle === "zero" && <>
            <p>{s > 0.5 ? `${money(s)} a month has no job yet. Give every dollar a job: send it to the ladder or a savings line.` : s < -0.5 ? `You have assigned ${money(-s)} more than you earn.` : "Every dollar has a job. Well done."}</p>
            {kinds.map((k) => <Bucket key={k.id} name={k.label} amount={spent(i, k.id)} income={inc} color={k.color} />)}
          </>}
          {i.budgetStyle === "giveSaveLive" && <>
            <Bucket name="1. Give" amount={spent(i, "giving")} target={10} income={inc} color="#8e44ad" />
            <Bucket name="2. Save" amount={spent(i, "savings") + Math.max(0, s)} income={inc} color="#1f9d55" />
            <Bucket name="3. Live" amount={spent(i, "needs") + spent(i, "wants") + spent(i, "debt")} income={inc} color="#2b59c3" />
            <p className="muted" style={{ fontSize: 13 }}>Giving comes off the top, then saving, and you live on the rest.</p>
          </>}
        </div>
        <div className="card">
          <b>Sinking funds</b>
          <p className="muted" style={{ fontSize: 14, marginTop: 2 }}>Yearly bills, saved for a little each month so a surplus is not already spoken for.</p>
          {sinking.length === 0 && <p className="muted">Add an expense with the Yearly frequency to make a sinking fund.</p>}
          {sinking.map((f) => <div key={f.id} className="row"><span>{f.name}</span><span>{money(f.amount)}/yr → {money(monthlyOf(f))}/mo</span></div>)}
          {sinking.length > 0 && <div className="row" style={{ borderTop: "1px solid var(--line)", marginTop: 8, paddingTop: 8 }}><b>Set aside each month</b><b>{money(sinking.reduce((x, f) => x + monthlyOf(f), 0))}</b></div>}
        </div>
      </div>

      <h2>12-month forecast</h2>
      <div className="card">
        <ForecastBars data={fc} />
        {fc.some((m) => m.three) && <p className="muted" style={{ fontSize: 14 }}>Three-paycheck months (light green): {fc.filter((m) => m.three).map((m) => m.label).join(", ")}. Each one is bonus money for the ladder or an extra principal payment.</p>}
        <b>Twelve-month surplus: {money(fc.reduce((x, m) => x + m.income - m.out, 0))}</b>
      </div>
      <CsvImport />
      <Verses list={verses.budget} note="Put giving first, then know the state of your flocks every month." />
      <Disclaimer />
    </>
  );
}

function Bucket({ name, amount, target, income, color, over }: { name: string; amount: number; target?: number; income: number; color: string; over?: boolean }) {
  const share = (amount / Math.max(1, income)) * 100;
  const bad = target !== undefined && (over ? share > target + 1 : share + 1 < target);
  return (
    <div style={{ margin: "10px 0" }}>
      <div className="row" style={{ fontSize: 15 }}><span>{name}</span>
        <span style={{ color: bad ? "var(--red)" : "var(--muted)" }}>{money(amount)} · {pct(share, 0)}{target !== undefined && ` (goal ${target}%)`}</span></div>
      <div className="bar"><div style={{ width: `${Math.min(100, Math.max(0, share))}%`, background: color }} />{target !== undefined && <i style={{ left: `${target}%` }} />}</div>
    </div>
  );
}

type Month = { label: string; income: number; out: number; three: boolean };
function forecast(incomes: Income[], out: number): Month[] {
  const now = new Date();
  const payday = new Date(now); while (payday.getDay() !== 5) payday.setDate(payday.getDate() + 1);
  return Array.from({ length: 12 }, (_, k) => {
    const ms = new Date(now.getFullYear(), now.getMonth() + k + 1, 1), me = new Date(now.getFullYear(), now.getMonth() + k + 2, 1);
    let income = 0, three = false;
    for (const x of incomes) {
      if (x.freq === "weekly" || x.freq === "biweekly") {
        const step = x.freq === "weekly" ? 7 : 14; let n = 0;
        for (const d = new Date(payday); d < me; d.setDate(d.getDate() + step)) if (d >= ms) n++;
        income += n * x.amount; if (x.freq === "biweekly" && n >= 3) three = true;
      } else if (x.freq === "semimonthly") income += x.amount * 2;
      else if (x.freq === "monthly") income += x.amount;
      else income += x.amount / 12;
    }
    return { label: ms.toLocaleDateString("en-US", { month: "short" }), income, out, three };
  });
}

function ForecastBars({ data }: { data: Month[] }) {
  const vals = data.map((m) => m.income - m.out);
  const max = Math.max(1, ...vals.map(Math.abs));
  const W = 900, H = 200, mid = H / 2, bw = W / 12;
  return (
    <svg viewBox={`0 0 ${W} ${H + 20}`} className="chart" role="img" aria-label="Monthly surplus for the next 12 months">
      <line x1={0} x2={W} y1={mid} y2={mid} stroke="var(--line)" />
      {data.map((m, k) => { const v = vals[k], h = (Math.abs(v) / max) * (mid - 20); return (
        <g key={k}>
          <rect x={k * bw + 8} width={bw - 16} y={v >= 0 ? mid - h : mid} height={Math.max(1, h)} rx={4} fill={v < 0 ? "#c0392b" : m.three ? "#6fd3a7" : "#1f9d55"} />
          <text x={k * bw + bw / 2} y={v >= 0 ? mid - h - 5 : mid + h + 14} textAnchor="middle">{short(v)}</text>
          <text x={k * bw + bw / 2} y={H + 16} textAnchor="middle">{m.label}</text>
        </g>
      ); })}
    </svg>
  );
}

const rules: [ExpenseKind, string[]][] = [
  ["giving", ["church", "tithe", "donation", "ministry", "charity"]],
  ["debt", ["loan", "card payment", "credit card", "capital one", "discover", "amex", "synchrony", "affirm", "klarna"]],
  ["savings", ["savings", "vanguard", "fidelity", "schwab", "401k", "roth", "brokerage"]],
  ["wants", ["restaurant", "netflix", "spotify", "hulu", "disney", "starbucks", "doordash", "uber eats", "grubhub", "amazon", "movie", "cafe", "mcdonald", "chick-fil-a"]],
  ["needs", ["grocery", "publix", "walmart", "kroger", "aldi", "costco", "target", "electric", "fpl", "water", "utility", "verizon", "at&t", "t-mobile", "comcast", "xfinity", "insurance", "geico", "progressive", "state farm", "mortgage", "rent", "shell", "chevron", "exxon", "wawa", "racetrac", "pharmacy", "cvs", "walgreens", "doctor"]],
];
function splitCsv(line: string) {
  const out: string[] = []; let cur = "", q = false;
  for (const ch of line) { if (ch === '"') q = !q; else if (ch === "," && !q) { out.push(cur); cur = ""; } else cur += ch; }
  out.push(cur); return out.map((x) => x.trim());
}

/** Plan vs actual from a bank CSV. Read in the browser only; nothing is uploaded. */
function CsvImport() {
  const { i } = usePlan();
  const [res, setRes] = useState<{ by: Record<string, number>; unc: number; n: number } | null>(null);
  const read = async (f: File) => {
    const lines = (await f.text()).split(/\r?\n/).filter((l) => l.trim());
    const h = splitCsv(lines[0] || "").map((x) => x.toLowerCase());
    const si = Math.max(0, h.findIndex((x) => /desc|payee|memo|name/.test(x)));
    const ai = h.findIndex((x) => x.includes("amount")), di = h.findIndex((x) => /debit|withdraw/.test(x));
    const by: Record<string, number> = {}; let unc = 0, n = 0;
    for (const line of lines.slice(1)) {
      const c = splitCsv(line);
      const num = (k: number) => (k < 0 || k >= c.length ? NaN : parseFloat(c[k].replace(/[$,]/g, "").replace("(", "-").replace(")", "")));
      let spend = 0; const a = num(ai);
      if (!Number.isNaN(a)) spend = a < 0 ? -a : 0; else { const d = num(di); if (!Number.isNaN(d)) spend = Math.abs(d); }
      if (spend <= 0) continue; n++;
      const desc = (c[si] || "").toLowerCase();
      const e = i.expenses.find((x) => x.name && desc.includes(x.name.toLowerCase()));
      const kind = e?.kind ?? rules.find(([, w]) => w.some((x) => desc.includes(x)))?.[0];
      if (kind) by[kind] = (by[kind] || 0) + spend; else unc += spend;
    }
    setRes({ by, unc, n });
  };
  return (
    <>
      <h2>Plan vs actual</h2>
      <div className="card">
        <p className="muted" style={{ marginTop: 0 }}>Download a statement as CSV from your bank (date, description, amount). Wise Dollar sorts it with simple word rules in your browser; the file is not uploaded anywhere.</p>
        <input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} style={{ width: "auto" }} />
        {res && (
          <table className="t" style={{ marginTop: 12 }}>
            <thead><tr><th>Category</th><th>Plan (monthly)</th><th>Actual</th><th>Over / under</th></tr></thead>
            <tbody>
              {kinds.map((k) => { const plan = spent(i, k.id), act = res.by[k.id] || 0, d = act - plan; return (
                <tr key={k.id}><td>{k.label}</td><td>{money(plan)}</td><td>{money(act)}</td><td style={{ color: d > 0 ? "var(--red)" : "var(--green)" }}>{d > 0 ? "over" : "under"} {money(Math.abs(d))}</td></tr>
              ); })}
              <tr><td>Not sorted</td><td>-</td><td>{money(res.unc)}</td><td /></tr>
            </tbody>
          </table>
        )}
        {res && <p className="muted" style={{ fontSize: 13 }}>{res.n} spending lines read. A statement covering more than one month is added together.</p>}
      </div>
    </>
  );
}
