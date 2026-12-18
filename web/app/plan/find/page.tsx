"use client";
import { useRouter } from "next/navigation";
import { usePlan } from "@/components/PlanProvider";
import { Disclaimer, Num, Verses } from "@/components/ui";
import { dateAfter, duration, finders, money, monthsToBalance, verses, type Inputs } from "@/lib/engine";

export default function Find() {
  const { i, set } = usePlan();
  const router = useRouter();
  const f = finders(i);
  const amounts: Record<string, number> = { pmi: f.pmi, insurance: f.insurance, tax: f.tax, refi: f.refi, bt: f.bt, rewards: f.rewards };
  const total = Object.entries(amounts).filter(([k]) => i.findIncluded.includes(k)).reduce((s, [, v]) => s + v, 0);
  const n = (k: keyof Inputs) => (v: number) => set({ [k]: v } as Partial<Inputs>);
  const m80 = monthsToBalance(i.homeOriginalValue * 0.8, i, i.extra), m78 = monthsToBalance(i.homeOriginalValue * 0.78, i, i.extra), b80 = monthsToBalance(i.homeOriginalValue * 0.8, i, 0);

  const Finder = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
    <div className="card">
      <div className="row"><b>{title}</b>
        <label className="check" style={{ color: "var(--green)" }}>{money(amounts[id])}/mo
          <input type="checkbox" checked={i.findIncluded.includes(id)} onChange={(e) => set({ findIncluded: e.target.checked ? [...i.findIncluded, id] : i.findIncluded.filter((x) => x !== id) })} /></label></div>
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>{children}</div>
    </div>
  );
  const note = (t: string, red = false) => <p className="muted" style={{ fontSize: 13, margin: 0, color: red ? "var(--red)" : undefined }}>{t}</p>;

  return (
    <>
      <h1>Find your extra $</h1>
      <p className="muted">Before comparing, find the money. Tick the ones that apply and add them to your monthly extra.</p>
      <div className="card row">
        <div><small className="muted">Found so far</small><div className="big" style={{ fontSize: 30 }}>{money(total)} a month</div></div>
        <button className="btn" disabled={total <= 0} onClick={() => { set({ extra: Math.round(i.extra + total) }); router.push("/plan/compare"); }}>Add {money(total)} to my monthly extra</button>
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        {Finder({ id: "pmi", title: "🏠 Remove PMI", children: <>
          <Num label="Original home value" pre="$" value={i.homeOriginalValue} onChange={n("homeOriginalValue")} />
          <Num label="PMI each month" pre="$" value={i.pmiMonthly} onChange={n("pmiMonthly")} />
          {m80 !== null && note(m80 === 0 ? "Your loan is already at or below 80% of the original value. Ask your lender to drop PMI now."
            : `Ask to drop PMI at 80% in ${dateAfter(m80)}${b80 !== null && b80 > m80 ? ` (${duration(b80 - m80)} sooner than minimum payments)` : ""}. It must end by law at 78% (${m78 !== null ? dateAfter(m78) : "-"}) if payments are current.`)}
        </> })}
        {Finder({ id: "insurance", title: "🛡️ Shop home and auto insurance", children: <>
          <Num label="Premiums now (monthly)" pre="$" value={i.insuranceMonthly} onChange={n("insuranceMonthly")} />
          <Num label="Saving if you shop" post="%" value={i.insuranceSavePct} onChange={n("insuranceSavePct")} width={60} />
          {note("Get three quotes, raise deductibles if you have the emergency fund, bundle, and ask for every discount.")}
        </> })}
        {Finder({ id: "tax", title: "🏛️ Appeal the property tax assessment", children: <>
          <Num label="Assessed value" pre="$" value={i.assessedValue} onChange={n("assessedValue")} />
          <Num label="Tax rate (mills per $1,000)" value={i.millage} onChange={n("millage")} width={60} />
          <Num label="Value cut if you win" post="%" value={i.appealPct} onChange={n("appealPct")} width={60} />
          {note("In Florida, check your TRIM notice in August and contact the county property appraiser before the deadline on it.")}
        </> })}
        {Finder({ id: "refi", title: "🚗 Refinance a car or student loan", children: <>
          <Num label="Balance" pre="$" value={i.refiBalance} onChange={n("refiBalance")} />
          <Num label="Rate now" post="%" value={i.refiRate} onChange={n("refiRate")} width={60} />
          <Num label="Months left" value={i.refiMonthsLeft} onChange={n("refiMonthsLeft")} width={60} />
          <Num label="New rate" post="%" value={i.refiNewRate} onChange={n("refiNewRate")} width={60} />
          {note(`Same months left. Total interest change: ${money(f.refiInterest)}. Refinancing federal student loans into a private loan loses federal protections.`)}
        </> })}
        {Finder({ id: "bt", title: "💳 Balance transfer card", children: <>
          <Num label="Card balance" pre="$" value={i.btBalance} onChange={n("btBalance")} />
          <Num label="Card APR now" post="%" value={i.btAPR} onChange={n("btAPR")} width={60} />
          <Num label="Transfer fee" post="%" value={i.btFeePct} onChange={n("btFeePct")} width={60} />
          <Num label="0% months" value={i.btMonths} onChange={n("btMonths")} width={60} />
          {note(`Pay ${money(f.btPay)} a month to clear it before the 0% ends. Saves about ${money(f.btSaved)} of interest after the ${money(f.btFee)} fee.`)}
        </> })}
        {Finder({ id: "rewards", title: "💵 Cash-back card", children: <>
          <Num label="Monthly card spending" pre="$" value={i.rewardsSpend} onChange={n("rewardsSpend")} />
          <Num label="Cash back" post="%" value={i.rewardsPct} onChange={n("rewardsPct")} width={60} />
          {note("Only if you pay the full balance every month. Carrying a balance at about 20% wipes out any reward.", true)}
        </> })}
      </div>
      <Verses list={verses.saving} note="Small leaks add up. Plugging them puts oil back in the dwelling." />
      <Disclaimer />
    </>
  );
}
