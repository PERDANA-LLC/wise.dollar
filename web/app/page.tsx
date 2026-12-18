import Link from "next/link";
import { compare, defaultInputs, headline, money, pathInfo } from "@/lib/engine";

export default function Home() {
  const c = compare(defaultInputs);
  return (
    <div className="wrap">
      <section className="hero">
        <h1>Should your extra $300 a month go to the house, or somewhere else?</h1>
        <p className="muted">Wise Dollar compares paying extra on your mortgage with an index fund, a fixed annuity, an IUL, bonds, savings and paying other debts first. Same dollars, same years, after tax, with the trade-offs in plain words.</p>
        <div className="btnrow"><Link href="/plan" className="btn">Try it with your numbers</Link><Link href="/signup" className="btn ghost">Save your plan free</Link></div>
      </section>

      <div className="card" style={{ marginTop: 24 }}>
        <small className="muted">Example: $300,000 loan at 7%, 30 years, $300 extra a month, a sample family's budget and debts</small>
        <p className="headline" style={{ marginTop: 6 }}>{headline(defaultInputs, c)}</p>
        <table className="t">
          <thead><tr><th>Path</th><th>Net worth after 30 years (after tax)</th></tr></thead>
          <tbody>{c.ranked.slice(0, 5).map((r) => <tr key={r.path}><td><span className="dot" style={{ background: pathInfo(r.path).color }} />{pathInfo(r.path).name}</td><td>{money(r.end)}</td></tr>)}</tbody>
        </table>
        <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Change any number and the answer changes. <Link href="/plan/compare">See all 13 paths →</Link></p>
      </div>

      <h2>Everything you need to decide</h2>
      <div className="grid g3">
        {[["⚖️ Compare 13 paths", "Extra principal, index fund, MYGA, IUL, split, Treasuries, I bonds, savings, biweekly, CDs, debt first, money market, T-bills.", "/plan/compare"],
          ["🏁 Debt-free countdown", "Your mortgage-free date and milestones: PMI gone, 25/50/75% paid, house paid off.", "/plan"],
          ["🪜 Next-dollar ladder", "Emergency fund, 401(k) match, bad debt, HSA and Roth, then the comparison.", "/plan/ladder"],
          ["📊 Cash flow and budget", "50/30/20, zero-based or give-save-live; sinking funds; three-paycheck months.", "/plan/cashflow"],
          ["💳 Debt check", "Good, gray or bad debt by rate and purpose, and the fastest payoff order.", "/plan/debts"],
          ["🔍 Find your extra $", "Drop PMI, shop insurance, appeal property tax, refinance, balance transfer.", "/plan/find"],
          ["⏱️ What-if timeline", "Slide to any year and see where each path stands.", "/plan/timeline"],
          ["🎓 Wise Dollar Learn", "Seventeen short lessons with quizzes: money, banks, debt and leverage, taxes, real estate, stocks and more.", "/lessons"],
          ["📖 Stewardship mode", "Optional KJV verses beside each tool, for families who want them.", "/plan"]].map(([t, d, h]) => (
          <Link key={t} href={h} className="card"><b>{t}</b><p className="muted" style={{ margin: "4px 0 0" }}>{d}</p></Link>
        ))}
      </div>

      <h2>Honest by design</h2>
      <div className="grid g3">
        <div className="card"><b>Same dollars on every path</b><p className="muted">When a loan is paid off, its payment keeps working on that path. No path gets extra money.</p></div>
        <div className="card"><b>Risk and access shown</b><p className="muted">Worst and best case, and how much you could reach in an emergency in years 1, 5 and 10.</p></div>
        <div className="card"><b>No commissions</b><p className="muted">We don't sell insurance or annuities. Education and scenario planning only, not financial advice.</p></div>
      </div>
      <p className="verse">“The rich ruleth over the poor, and the borrower is servant to the lender.” Proverbs 22:7 (KJV)</p>
    </div>
  );
}
