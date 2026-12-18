import Link from "next/link";

// Suggested plans from ../Concept.md section 7. Not tested and not on sale.
const plans = [
  { name: "Free", price: "$0", note: "The calculator, always free", features: ["All 13 comparison paths", "Cash flow, debt check, ladder, find your extra $", "What-if timeline and countdown", "Lessons and quizzes", "Save one plan with a free account"] },
  { name: "Pro", price: "$5-9 a month or $49 a year", note: "For your family", features: ["Several saved scenarios side by side", "Monte Carlo ranges", "Printable one-page plan (PDF)", "IUL illustration analyzer (upload the PDF)", "Monthly check-in email"] },
  { name: "Professional", price: "$29-99 a month", note: "Brokers, advisors, real estate agents", features: ["Your logo and colors", "Client reports", "Lead capture", "Embed on your website"] },
  { name: "IUL second opinion", price: "$19-49 one time", note: "Before you sign", features: ["Upload an IUL illustration", "Stress test at lower caps", "Questions to bring back to the agent"] },
];

export default function Pricing() {
  return (
    <div className="wrap">
      <h1>Plans</h1>
      <p className="banner">Beta: everything is free while we build. Paid plans are not on sale yet; these prices are suggestions to test.</p>
      <div className="grid g4" style={{ marginTop: 20 }}>
        {plans.map((p) => (
          <div key={p.name} className="card price">
            <b>{p.name}</b>
            <p style={{ margin: "4px 0" }}>{p.price}</p>
            <p className="muted" style={{ margin: "0 0 8px" }}>{p.note}</p>
            <ul style={{ paddingLeft: 18, margin: 0 }}>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
        ))}
      </div>
      <p style={{ marginTop: 24 }}>No insurance or annuity commissions and no paid placements, so the answer stays independent. <Link href="/signup">Start free</Link></p>
    </div>
  );
}
