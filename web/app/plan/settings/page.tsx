"use client";
import { usePlan } from "@/components/PlanProvider";
import { Disclaimer, Num } from "@/components/ui";
import type { Inputs } from "@/lib/engine";

export default function Settings() {
  const { i, set, reset } = usePlan();
  const n = (k: keyof Inputs) => (v: number) => set({ [k]: v } as Partial<Inputs>);
  const chk = (k: keyof Inputs, label: string) => (
    <label className="check"><input type="checkbox" checked={Boolean(i[k])} onChange={(e) => set({ [k]: e.target.checked } as Partial<Inputs>)} /> {label}</label>);
  return (
    <>
      <h1>Rates & assumptions</h1>
      <p className="muted">Defaults come from public web sources dated 2026-12-03 to 2026-12-17 (mortgage, annuity, savings, CD, Treasury and I bond rate pages). Rates change; recheck before deciding.</p>
      <div className="grid g2">
        <div className="card" style={{ display: "grid", gap: 8 }}>
          <b>Index fund</b>
          <Num label="Expected yearly return" post="%" value={i.indexReturn} onChange={n("indexReturn")} width={70} />
          <Num label="Expense ratio" post="%" value={i.expenseRatio} onChange={n("expenseRatio")} width={70} />
          {chk("indexInRoth", "Held in a Roth/IRA (no tax on growth)")}
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>Path A invests here after the house is paid off; the split and debt-first paths use it too.</p>
          <b style={{ marginTop: 10 }}>Fixed annuity (MYGA)</b>
          <Num label="Guaranteed rate (top 5-yr 6.30%, 2026-12-17)" post="%" value={i.mygaRate} onChange={n("mygaRate")} width={70} />
          <Num label="Term" post="yrs" value={i.mygaTerm} onChange={n("mygaTerm")} width={70} />
          <Num label="Surrender charge, year 1" post="%" value={i.mygaSurrender} onChange={n("mygaSurrender")} width={70} />
          <b style={{ marginTop: 10 }}>IUL (illustrative)</b>
          <Num label="Assumed index price return" post="%" value={i.iulIndexReturn} onChange={n("iulIndexReturn")} width={70} help="Price return only, no dividends" />
          <Num label="Cap" post="%" value={i.iulCap} onChange={n("iulCap")} width={70} />
          <Num label="Floor" post="%" value={i.iulFloor} onChange={n("iulFloor")} width={70} />
          <Num label="Participation" post="%" value={i.iulParticipation} onChange={n("iulParticipation")} width={70} />
          <Num label="Policy charges per year" post="%" value={i.iulCharge} onChange={n("iulCharge")} width={70} help="Of account value; a simple stand-in for cost of insurance and fees" />
          <Num label="Premium load" post="%" value={i.iulPremiumLoad} onChange={n("iulPremiumLoad")} width={70} />
          <Num label="Surrender period" post="yrs" value={i.iulSurrenderYears} onChange={n("iulSurrenderYears")} width={70} />
          {chk("iulStress", "Stress test: caps drop")}
          {i.iulStress && <>
            <Num label="Cap drops by" post="pts" value={i.iulCapDrop} onChange={n("iulCapDrop")} width={70} />
            <Num label="Starting in year" value={i.iulCapDropYear} onChange={n("iulCapDropYear")} width={70} />
          </>}
        </div>
        <div className="card" style={{ display: "grid", gap: 8, alignContent: "start" }}>
          <b>Safe savings rates</b>
          <Num label="10-year Treasury (2026-12-11)" post="%" value={i.treasuryYield} onChange={n("treasuryYield")} width={70} />
          <Num label="I bond composite (Nov 2026)" post="%" value={i.ibondRate} onChange={n("ibondRate")} width={70} />
          <Num label="High-yield savings APY (2026-12-09)" post="%" value={i.hysaAPY} onChange={n("hysaAPY")} width={70} />
          <Num label="5-year CD APY (2026-12-15)" post="%" value={i.cdAPY} onChange={n("cdAPY")} width={70} />
          <Num label="Money market APY (2026-12-16)" post="%" value={i.moneyMarketAPY} onChange={n("moneyMarketAPY")} width={70} />
          <Num label="26-week T-bill (2026-11-30)" post="%" value={i.tbillRate} onChange={n("tbillRate")} width={70} />
          <Num label="Variable rates fall by" post="pts" value={i.variableRateDrop} onChange={n("variableRateDrop")} width={70} help="Savings, money market and T-bills after year 2; CDs after year 5; Treasuries after year 10" />
          <b style={{ marginTop: 10 }}>Split path</b>
          <Num label="Share to extra principal" post="%" value={i.splitToPrincipal} onChange={n("splitToPrincipal")} width={70} />
          <b style={{ marginTop: 10 }}>Taxes</b>
          {chk("afterTax", "Show after-tax results")}
          <Num label="Federal income tax bracket" post="%" value={i.taxOrdinary} onChange={n("taxOrdinary")} width={70} />
          <Num label="State income tax (Florida: 0)" post="%" value={i.taxState} onChange={n("taxState")} width={70} />
          <Num label="Long-term capital gains" post="%" value={i.taxCapGains} onChange={n("taxCapGains")} width={70} />
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>Savings, CDs and money market are taxed every year; Treasuries and T-bills federal only; I bonds and MYGA when cashed; index fund gains at the end; IUL assumed tax-free through policy loans. The mortgage interest deduction is ignored (most families take the standard deduction).</p>
          <b style={{ marginTop: 10 }}>Reset</b>
          <p><button className="btn small ghost" onClick={() => { if (confirm("Reset all your numbers, debts, income and expenses to the sample defaults?")) reset(); }}>Reset every number to the defaults</button></p>
        </div>
      </div>
      <Disclaimer />
    </>
  );
}
