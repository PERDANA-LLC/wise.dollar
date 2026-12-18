"use client";
import Link from "next/link";
import { usePlan } from "@/components/PlanProvider";
import { Disclaimer, Num, NumBox, Stat, Verses } from "@/components/ui";
import { breakEvenText, dateAfter, mortgagePayment, debtPlan, duration, grade, headline, ladder, money, monthsToBalance, surplus, verses } from "@/lib/engine";

export default function Overview() {
  const { i, c, set } = usePlan();
  const s = surplus(i);
  const a = monthsToBalance(0, i, i.extra), base = monthsToBalance(0, i, 0);
  const bad = i.debts.filter((d) => grade(i, d.apr, d.purpose) === "bad");
  const next = ladder(i).steps.find((x) => !x.done);
  const milestones: [string, number | null][] = [
    ["PMI can be dropped (80%)", i.pmiMonthly > 0 ? monthsToBalance(i.homeOriginalValue * 0.8, i, i.extra) : null],
    ["25% paid", monthsToBalance(i.balance * 0.75, i, i.extra)],
    ["50% paid", monthsToBalance(i.balance * 0.5, i, i.extra)],
    ["75% paid", monthsToBalance(i.balance * 0.25, i, i.extra)],
    ["Other debts gone", i.debts.length ? debtPlan(i.debts, 0, i.debtOrder).months : null],
    ["House paid off", a],
  ];
  return (
    <>
      <div className="card">
        <div className="row" style={{ justifyContent: "flex-start", flexWrap: "wrap", fontSize: 22 }}>
          Should your extra
          <NumBox value={i.extra} onChange={(v) => set({ extra: v })} style={{ width: 120, fontSize: 22, fontWeight: 700 }} />
          a month go to the house or somewhere else?
        </div>
        <p className="headline" style={{ marginTop: 12 }}>{headline(i, c)}</p>
        <p className="muted" style={{ margin: 0 }}>{breakEvenText(i, c)}</p>
        <div className="btnrow">
          <Link href="/plan/compare" className="btn">See the full comparison</Link>
          {s > 0 && Math.abs(s - i.extra) > 1 && <button className="btn ghost" onClick={() => set({ extra: Math.round(s) })}>Use my cash flow surplus ({money(s)})</button>}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <b>🏁 Debt-free countdown</b>
        {a !== null && <>
          <div className="big">Mortgage-free in {duration(a)}</div>
          <div className="muted">{dateAfter(a)}, paying {money(i.extra)} extra a month.{base !== null && base > a && ` That is ${duration(base - a)} sooner than minimum payments (${dateAfter(base)}).`}</div>
        </>}
        <div className="milestones">
          {milestones.filter(([, m]) => m !== null).map(([label, m]) => <div key={label}>{m === 0 ? "✅" : "⏳"}<b>{label}</b>{m === 0 ? "Done" : dateAfter(m!)}</div>)}
        </div>
      </div>

      <div className="stats">
        <Stat label="Monthly surplus" value={money(s)} color={s >= 0 ? "#1f9d55" : "#c0392b"} note="from Cash flow" href="/plan/cashflow" />
        <Stat label="Bad debt to pay first" value={money(bad.reduce((x, d) => x + d.balance, 0))} color="#c0392b" note={`${bad.length} debts in the debt check`} href="/plan/debts" />
        <Stat label="Next dollar goes to" value={next ? `Step ${next.id}` : "All done"} color="#2b59c3" note={next?.title} href="/plan/ladder" />
        <Stat label="Monthly payment" value={money(mortgagePayment(i))} note={`${money(i.balance)} at ${i.rate}%`} href="/plan/compare" />
      </div>

      <h2>Your mortgage</h2>
      <div className="card fields">
        <Num label="Loan balance" pre="$" value={i.balance} onChange={(v) => set({ balance: v })} />
        <Num label="Interest rate" post="%" value={i.rate} onChange={(v) => set({ rate: v })} width={70} />
        <Num label="Years left" value={i.yearsLeft} onChange={(v) => set({ yearsLeft: v })} width={70} />
        <Num label="Compare over" post="yrs" value={i.horizonYears} onChange={(v) => set({ horizonYears: Math.max(1, Math.min(50, v)) })} width={70} />
      </div>

      <h2>Start here</h2>
      <div className="grid g3">
        {[["1. Know your cash flow", "Income, bills, sinking funds and your surplus.", "/plan/cashflow"],
          ["2. Check your debts", "Good, gray or bad debt, and the payoff order.", "/plan/debts"],
          ["3. Find your extra $", "PMI, insurance, refinance, balance transfer and more.", "/plan/find"],
          ["4. Climb the ladder", "Where the next dollar goes, in order.", "/plan/ladder"],
          ["5. Compare the paths", "House vs index fund, annuity, IUL, bonds and savings.", "/plan/compare"],
          ["6. Learn the why", "Seventeen short lessons with quizzes.", "/lessons"]].map(([t, d, h]) => (
          <Link key={h} href={h} className="card"><b>{t}</b><p className="muted" style={{ margin: "4px 0 0" }}>{d}</p></Link>
        ))}
      </div>
      <Verses list={verses.plan} note="Count the cost before you build. These numbers help a family sit down first." />
      <Disclaimer />
    </>
  );
}

