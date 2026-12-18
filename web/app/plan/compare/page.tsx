"use client";
import { usePlan } from "@/components/PlanProvider";
import { Disclaimer, NetWorthChart, Num, Verses } from "@/components/ui";
import { breakEvenText, dateAfter, headline, houseFirst, money, mortgagePayment, pathInfo, paths, short, verses } from "@/lib/engine";

export default function Compare() {
  const { i, c, set } = usePlan();
  const toggle = (id: string) => set({ enabledPaths: i.enabledPaths.includes(id) ? i.enabledPaths.filter((x) => x !== id) : [...i.enabledPaths, id] });
  return (
    <>
      <h1>Compare paths</h1>
      <p className="muted">Same mortgage, same extra dollars, same end date. Net worth = loan paid down + savings {i.afterTax ? "after tax" : "before tax"} − other debts.</p>
      <div className="grid g2">
        <div className="card">
          <b>Your mortgage and extra dollars</b>
          <div className="fields" style={{ marginTop: 10 }}>
            <Num label="Loan balance" pre="$" value={i.balance} onChange={(v) => set({ balance: v })} />
            <Num label="Interest rate" post="%" value={i.rate} onChange={(v) => set({ rate: v })} width={70} />
            <Num label="Years left" value={i.yearsLeft} onChange={(v) => set({ yearsLeft: v })} width={70} />
            <Num label="Compare over" post="yrs" value={i.horizonYears} onChange={(v) => set({ horizonYears: Math.max(1, Math.min(50, v)) })} width={70} />
          </div>
          <label className="field" style={{ marginTop: 12 }}>
            <span>Extra each month</span>
            <input type="range" min={0} max={3000} step={25} value={i.extra} onChange={(e) => set({ extra: Number(e.target.value) })} style={{ flex: 1, width: "auto" }} />
            <b style={{ width: 70, textAlign: "right" }}>{money(i.extra)}</b>
          </label>
          <p className="muted" style={{ fontSize: 13, margin: "8px 0 0" }}>Monthly payment (principal and interest): {money(mortgagePayment(i), true)}. Every path spends the same dollars each month; when a loan is paid off, its payment keeps going into that path's savings.</p>
        </div>
        <div className="card">
          <b>Paths to compare</b>
          <div className="toggles" style={{ marginTop: 10 }}>
            {paths.map((p) => (
              <label key={p.id} title={p.blurb}><input type="checkbox" checked={i.enabledPaths.includes(p.id)} onChange={() => toggle(p.id)} />
                <span className="dot" style={{ background: p.color }} />{p.letter}. {p.name}</label>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <p className="headline">{headline(i, c)}</p>
        <p className="muted" style={{ marginTop: 0 }}>{breakEvenText(i, c)}</p>
        <NetWorthChart c={c} />
        <p className="muted" style={{ fontSize: 13 }}>Home value is the same on every path, so it is left out. Home equity is counted but is hard to reach in an emergency.</p>
      </div>

      <h2>Scorecard</h2>
      <div className="card" style={{ overflowX: "auto" }}>
        <table className="t">
          <thead><tr><th>Path</th><th>Net worth at end</th><th>Worst / best*</th><th>Mortgage-free</th><th>Interest saved</th><th>Reach it: yr 1</th><th>yr 5</th><th>yr 10</th><th>Guaranteed</th></tr></thead>
          <tbody>
            {c.ranked.map((r, k) => {
              const p = pathInfo(r.path), at = (y: number) => r.points[Math.min(y, r.points.length - 1)].liquid;
              return (
                <tr key={r.path}>
                  <td style={{ fontWeight: k === 0 ? 700 : 400 }}><span className="dot" style={{ background: p.color }} />{p.letter}. {p.name}</td>
                  <td><b>{money(r.end)}</b></td>
                  <td className="muted">{r.low === r.high ? "same" : `${short(r.low)} – ${short(r.high)}`}</td>
                  <td>{r.payoffMonth !== null ? dateAfter(r.payoffMonth) : `after ${Math.round(i.horizonYears)} yrs`}</td>
                  <td>{money(Math.max(0, c.baselineInterest - r.mortgageInterest))}</td>
                  <td>{short(at(1))}</td><td>{short(at(5))}</td><td>{short(at(10))}</td>
                  <td title={houseFirst(r.path) ? "Interest saved is guaranteed; money invested after payoff depends on the market" : ""}>
                    {houseFirst(r.path) ? "Payoff yes, investing no" : p.guaranteed ? "✅ Yes" : "〰️ Market"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="muted" style={{ fontSize: 13 }}>* Market return 3 points lower / higher. “Reach it” is money you could get in an emergency: savings after taxes and surrender charges or penalties. Money paid into the house does not count until you sell or borrow.</p>
      </div>

      <h2>What you give up with each path</h2>
      <div className="grid">
        {c.ranked.map((r) => { const p = pathInfo(r.path); return (
          <div key={r.path} className="card" style={{ borderLeft: `5px solid ${p.color}` }}><b>{p.name}</b><p className="muted" style={{ margin: "4px 0 0" }}>{p.blurb} {p.tradeoff}</p></div>
        ); })}
      </div>

      {i.enabledPaths.includes("D") && (
        <div className="card" style={{ marginTop: 16 }}>
          <b>❓ Questions to ask before buying an IUL</b>
          <ul>
            <li>What are the current cap and participation rate, and what are the guaranteed minimums?</li>
            <li>What are all the policy charges each year (cost of insurance, premium load, admin), in dollars?</li>
            <li>Show me the illustration at the guaranteed rates, not just the current ones.</li>
            <li>What happens if caps drop by 2-3 points after a few years?</li>
            <li>What is the surrender charge each year, and when does it end?</li>
            <li>What is the policy loan rate, and what happens if the policy lapses with a loan on it?</li>
          </ul>
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>We model the general product (indexed universal life), not any one company's brand. Charges are an illustrative single percent; turn on the stress test in Rates & assumptions.</p>
        </div>
      )}
      <Verses list={verses.debt} note="Even good debt is a yoke to plan out of. Weigh the guaranteed return of paying it down against what else the dollar could do." />
      <Disclaimer />
    </>
  );
}
