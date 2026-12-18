// npm run check: the Concept.md worked example (pre-tax, no fees, no other debts). Same numbers as the Mac app's `WiseDollar --check`.
import { compare, defaultInputs, mortgagePayment, paths, type Inputs } from "../lib/engine.ts";
const i: Inputs = { ...structuredClone(defaultInputs), debts: [], afterTax: false, expenseRatio: 0, enabledPaths: paths.map((p) => p.id) };
const c = compare(i);
const get = (id: string) => c.results.find((r) => r.path === id)!;
console.log("Payment", mortgagePayment(i).toFixed(2), "(expect 1995.91)");
const a = get("A");
console.log("A payoff month", a.payoffMonth, "(expect 247); interest saved", Math.round(c.baselineInterest - a.mortgageInterest), "(expect ~151521); savings", Math.round(a.end - i.balance));
for (const r of c.results) console.log(r.path, Math.round(r.points[30].savings), Math.round(r.end));
console.log("Biweekly payoff", get("I").payoffMonth, "(expect ~285); break-even", c.breakEven);
