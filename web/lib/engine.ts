// Wise Dollar money engine. A line-for-line port of the Mac app's Engine.swift
// (../app/Sources/WiseDollar/Engine.swift), so both give the same answers.
// All math is monthly; see ../Concept.md section 5. Education only, not advice.

export type Freq = "weekly" | "biweekly" | "semimonthly" | "monthly" | "yearly";
export const freqs: { id: Freq; label: string; perYear: number }[] = [
  { id: "weekly", label: "Weekly", perYear: 52 },
  { id: "biweekly", label: "Every 2 weeks", perYear: 26 },
  { id: "semimonthly", label: "Twice a month", perYear: 24 },
  { id: "monthly", label: "Monthly", perYear: 12 },
  { id: "yearly", label: "Yearly", perYear: 1 },
];
export const perYear = (f: Freq) => freqs.find((x) => x.id === f)!.perYear;

export type ExpenseKind = "giving" | "needs" | "wants" | "savings" | "debt";
export const kinds: { id: ExpenseKind; label: string; color: string }[] = [
  { id: "giving", label: "Giving", color: "#8e44ad" },
  { id: "needs", label: "Needs", color: "#2b59c3" },
  { id: "wants", label: "Wants", color: "#e67e22" },
  { id: "savings", label: "Savings", color: "#1f9d55" },
  { id: "debt", label: "Debt payments", color: "#c0392b" },
];
export type DebtPurpose = "holdsValue" | "raisesIncome" | "losesValue" | "spending";
export const purposes: { id: DebtPurpose; label: string }[] = [
  { id: "holdsValue", label: "Something that holds value" },
  { id: "raisesIncome", label: "Something that raises income" },
  { id: "losesValue", label: "Something that loses value" },
  { id: "spending", label: "Everyday spending" },
];

export type Income = { id: string; name: string; amount: number; freq: Freq };
export type Expense = { id: string; name: string; amount: number; freq: Freq; kind: ExpenseKind };
export type Debt = { id: string; name: string; balance: number; apr: number; minPayment: number; purpose: DebtPurpose };
export type DebtOrder = "avalanche" | "snowball";
export type BudgetStyle = "503020" | "zero" | "giveSaveLive";

export const defaultInputs = {
  balance: 300_000, rate: 7.0, yearsLeft: 30, extra: 300, horizonYears: 30,
  indexReturn: 7.0, expenseRatio: 0.05, indexInRoth: false,
  mygaRate: 6.3, mygaTerm: 5, mygaSurrender: 7,
  iulIndexReturn: 7, iulCap: 10, iulFloor: 0, iulParticipation: 100, iulCharge: 2, iulPremiumLoad: 6,
  iulSurrenderYears: 10, iulStress: false, iulCapDrop: 3, iulCapDropYear: 5,
  splitToPrincipal: 50,
  treasuryYield: 4.88, ibondRate: 5.51, hysaAPY: 4.7, cdAPY: 5.1, moneyMarketAPY: 4.25, tbillRate: 4.53, variableRateDrop: 0,
  taxOrdinary: 22, taxState: 0, taxCapGains: 15, afterTax: true,
  enabledPaths: ["A", "B", "C", "D", "E", "H", "G2", "N"] as string[],
  debts: [
    { id: "d1", name: "Credit card", balance: 6000, apr: 19.77, minPayment: 180, purpose: "spending" },
    { id: "d2", name: "Car loan", balance: 18000, apr: 7.5, minPayment: 420, purpose: "losesValue" },
  ] as Debt[],
  debtOrder: "avalanche" as DebtOrder, goodCut: 5, badCut: 8,
  incomes: [
    { id: "i1", name: "Paycheck", amount: 2700, freq: "biweekly" },
    { id: "i2", name: "Side income", amount: 400, freq: "monthly" },
  ] as Income[],
  expenses: [
    { id: "e1", name: "Tithe and giving", amount: 560, freq: "monthly", kind: "giving" },
    { id: "e2", name: "Mortgage (with escrow)", amount: 2450, freq: "monthly", kind: "needs" },
    { id: "e3", name: "Utilities and phone", amount: 380, freq: "monthly", kind: "needs" },
    { id: "e4", name: "Groceries", amount: 750, freq: "monthly", kind: "needs" },
    { id: "e5", name: "Gas and car costs", amount: 300, freq: "monthly", kind: "needs" },
    { id: "e6", name: "Car insurance (paid yearly)", amount: 1500, freq: "yearly", kind: "needs" },
    { id: "e7", name: "Car loan payment", amount: 420, freq: "monthly", kind: "debt" },
    { id: "e8", name: "Credit card minimum", amount: 180, freq: "monthly", kind: "debt" },
    { id: "e9", name: "Eating out and fun", amount: 350, freq: "monthly", kind: "wants" },
    { id: "e10", name: "Christmas and gifts", amount: 1200, freq: "yearly", kind: "wants" },
    { id: "e11", name: "Retirement (401k)", amount: 250, freq: "monthly", kind: "savings" },
  ] as Expense[],
  budgetStyle: "503020" as BudgetStyle,
  emergencySaved: 1500, starterGoal: 1000, emergencyMonths: 3, matchGapMonthly: 0,
  hsaRothEligible: true, hsaRothMonthlyGoal: 300, hsaRothDone: false,
  homeOriginalValue: 340_000, pmiMonthly: 125, insuranceMonthly: 260, insuranceSavePct: 15,
  assessedValue: 350_000, millage: 18, appealPct: 5,
  refiBalance: 18_000, refiRate: 7.5, refiMonthsLeft: 48, refiNewRate: 5.9,
  btBalance: 6000, btAPR: 19.77, btFeePct: 3, btMonths: 18, rewardsSpend: 1500, rewardsPct: 2,
  findIncluded: [] as string[],
  stewardship: false,
};
export type Inputs = typeof defaultInputs;

/** Fill in any fields missing from an older saved plan. */
export function normalize(x: unknown): Inputs {
  const d = structuredClone(defaultInputs);
  if (!x || typeof x !== "object") return d;
  const o = x as Record<string, unknown>;
  const out = { ...d } as Record<string, unknown>;
  for (const k of Object.keys(d)) {
    const v = o[k];
    if (v !== undefined && typeof v === typeof (d as Record<string, unknown>)[k]) out[k] = v;
  }
  return out as Inputs;
}

// ---------- derived ----------
export const monthlyRate = (i: Inputs) => i.rate / 1200;
export const termMonths = (i: Inputs) => Math.max(1, Math.round(i.yearsLeft * 12));
export const horizonMonths = (i: Inputs) => Math.max(12, Math.round(i.horizonYears) * 12);
export function payment(balance: number, r: number, n: number) {
  if (balance <= 0 || n <= 0) return 0;
  if (r === 0) return balance / n;
  return (balance * r) / (1 - Math.pow(1 + r, -n));
}
export const mortgagePayment = (i: Inputs) => payment(i.balance, monthlyRate(i), termMonths(i));
const monthly = (annualPct: number) => Math.pow(1 + annualPct / 100, 1 / 12) - 1;

export const monthlyOf = (x: { amount: number; freq: Freq }) => (x.amount * perYear(x.freq)) / 12;
export const monthlyIncome = (i: Inputs) => i.incomes.reduce((s, x) => s + monthlyOf(x), 0);
export const monthlyExpenses = (i: Inputs) => i.expenses.reduce((s, x) => s + monthlyOf(x), 0);
export const surplus = (i: Inputs) => monthlyIncome(i) - monthlyExpenses(i);
export const spent = (i: Inputs, k: ExpenseKind) => i.expenses.filter((e) => e.kind === k).reduce((s, x) => s + monthlyOf(x), 0);
export const essentialMonthly = (i: Inputs) => spent(i, "needs") + spent(i, "debt") + spent(i, "wants");

// ---------- paths ----------
export type PathID = "A" | "B" | "C" | "D" | "E" | "G" | "G2" | "H" | "I" | "M" | "N" | "Q" | "R";
export type PathInfo = { id: PathID; letter: string; name: string; blurb: string; tradeoff: string; guaranteed: boolean; color: string };
export const paths: PathInfo[] = [
  { id: "A", letter: "A", name: "Pay extra principal", color: "#27ae60", guaranteed: true,
    blurb: "Extra goes to the mortgage. After payoff, the whole old payment plus the extra is invested.",
    tradeoff: "Gives up easy access: extra principal is locked in the house until you sell or borrow. Gets a guaranteed, tax-free return equal to the loan rate." },
  { id: "B", letter: "B", name: "Index fund", color: "#2b59c3", guaranteed: false,
    blurb: "Extra is invested every month in a broad stock index fund.",
    tradeoff: "Gives up certainty: markets can fall 30-50% in a bad year. Gets the highest long-run growth and money you can sell any day." },
  { id: "C", letter: "C", name: "Fixed annuity (MYGA)", color: "#8d6e63", guaranteed: true,
    blurb: "Extra is saved at a guaranteed annuity rate. Surrender charge if taken early.",
    tradeoff: "Gives up access during the term and growth above the fixed rate. Gains taxed as income when withdrawn." },
  { id: "D", letter: "D", name: "IUL (MPI-style)", color: "#8e44ad", guaranteed: false,
    blurb: "Extra is paid as premium into an indexed universal life policy (cap, floor, charges).",
    tradeoff: "Gives up a big share of early premiums to charges, and caps limit good years. Gets a 0% floor, a death benefit and tax-free policy loans if kept in force." },
  { id: "E", letter: "E", name: "Split", color: "#16a085", guaranteed: false,
    blurb: "Part of the extra goes to principal, the rest to the index fund.",
    tradeoff: "A middle road: some guaranteed return from the house, some growth and access from the fund." },
  { id: "G", letter: "G", name: "Treasury notes", color: "#3f51b5", guaranteed: true,
    blurb: "Extra buys Treasury notes, rolled over. No state tax.", tradeoff: "Gives up growth above the yield. Gets U.S. government safety." },
  { id: "G2", letter: "G", name: "I bonds", color: "#26a69a", guaranteed: true,
    blurb: "Extra buys Series I bonds ($10,000 a year limit; any more goes to high-yield savings).",
    tradeoff: "Gives up access in year 1 and 3 months of interest if cashed before 5 years. Gets inflation protection." },
  { id: "H", letter: "H", name: "High-yield savings", color: "#00acc1", guaranteed: true,
    blurb: "Extra is saved in an online high-yield savings account.",
    tradeoff: "Gives up growth (the rate moves with the Fed and is taxed each year). Gets instant access and FDIC insurance. Best home for the emergency fund." },
  { id: "I", letter: "I", name: "Biweekly payments", color: "#7cb342", guaranteed: true,
    blurb: "Half the payment every two weeks (same as 1/12 of a payment extra each month).",
    tradeoff: "Free if you just pay 1/12 extra each month; avoid paid biweekly programs." },
  { id: "M", letter: "M", name: "CDs", color: "#ef8c00", guaranteed: true,
    blurb: "Extra is saved in CDs and rolled over.", tradeoff: "Gives up access (early-withdrawal penalty). Gets a locked rate for the term." },
  { id: "N", letter: "N", name: "High-interest debt first", color: "#e74c3c", guaranteed: true,
    blurb: "Extra pays off other debts first (from the debt check), then the mortgage.",
    tradeoff: "Every dollar on a 20% card is a guaranteed 20% return. Freed-up payments roll into the next debt, then the mortgage." },
  { id: "Q", letter: "Q", name: "Money market", color: "#d81b60", guaranteed: true,
    blurb: "Extra is saved in a money market account.", tradeoff: "Like savings, sometimes with checks or a debit card; funds are not FDIC insured." },
  { id: "R", letter: "R", name: "Treasury bills", color: "#78909c", guaranteed: true,
    blurb: "Extra buys T-bills, rolled over at each maturity. Federal tax only.", tradeoff: "Short-term government safety; the rate resets at each rollover." },
];
export const pathInfo = (p: PathID) => paths.find((x) => x.id === p)!;
export const houseFirst = (p: PathID) => p === "A" || p === "N" || p === "I";

type Tax = { kind: "none" } | { kind: "yearly"; t: number } | { kind: "atEnd"; t: number };
class Account {
  value = 0; contributions = 0; yearGain = 0;
  constructor(public tax: Tax, public rate: (y: number) => number,
    public penalty: (y: number, a: Account) => number = () => 0, public load = 0, public monthlyCharge = 0) {}
  deposit(x: number) { if (x <= 0) return; this.value += x * (1 - this.load); this.contributions += x; }
  grow(year: number) { this.value -= this.value * this.monthlyCharge; const g = this.value * this.rate(year); this.value += g; this.yearGain += g; }
  yearEnd() { if (this.tax.kind === "yearly") this.value -= Math.max(0, this.yearGain) * this.tax.t; this.yearGain = 0; }
  net(afterTax: boolean) {
    if (!afterTax) return this.value;
    if (this.tax.kind === "atEnd") return this.value - Math.max(0, this.value - this.contributions) * this.tax.t;
    return this.value;
  }
  reachable(y: number, afterTax: boolean) { return Math.max(0, this.net(afterTax) - this.penalty(y, this)); }
}

function makeAccount(p: PathID, i: Inputs, ir: number, iir: number): Account {
  const ord = (i.taxOrdinary + i.taxState) / 100, fed = i.taxOrdinary / 100, drop = i.variableRateDrop;
  const variable = (apy: number, after: number) => { const a = monthly(apy), b = monthly(Math.max(0, apy - drop)); return (y: number) => (y >= after ? b : a); };
  switch (p) {
    case "B": case "A": case "E": case "N": case "I": {
      const m = monthly(ir - i.expenseRatio);
      return new Account(i.indexInRoth ? { kind: "none" } : { kind: "atEnd", t: (i.taxCapGains + i.taxState) / 100 }, () => m);
    }
    case "C": {
      const m = monthly(i.mygaRate), term = Math.max(1, i.mygaTerm), sc = i.mygaSurrender / 100;
      return new Account({ kind: "atEnd", t: ord }, () => m, (y, a) => a.value * sc * (Math.max(0, term - y) / term));
    }
    case "D": {
      const years = Math.max(1, i.iulSurrenderYears), part = i.iulParticipation / 100;
      return new Account({ kind: "none" }, (y) => {
        const c = i.iulStress && y >= Math.floor(i.iulCapDropYear) ? Math.max(i.iulFloor, i.iulCap - i.iulCapDrop) : i.iulCap;
        return monthly(Math.min(c, Math.max(i.iulFloor, part * iir)));
      }, (y, a) => Math.min(a.value, a.contributions * 0.5 * (Math.max(0, years - y) / years)), i.iulPremiumLoad / 100, i.iulCharge / 100 / 12);
    }
    case "G": return new Account({ kind: "yearly", t: fed }, variable(i.treasuryYield, 10));
    case "G2": {
      const m = monthly(i.ibondRate);
      return new Account({ kind: "atEnd", t: fed }, () => m, (y, a) => (y < 1 ? a.value : y < 5 ? (a.value * i.ibondRate) / 100 / 4 : 0));
    }
    case "H": return new Account({ kind: "yearly", t: ord }, variable(i.hysaAPY, 2));
    case "M": return new Account({ kind: "yearly", t: ord }, variable(i.cdAPY, 5), (_y, a) => (a.value * i.cdAPY) / 100 / 2);
    case "Q": return new Account({ kind: "yearly", t: ord }, variable(i.moneyMarketAPY, 2));
    case "R": return new Account({ kind: "yearly", t: fed }, variable(i.tbillRate, 2));
  }
}

export type YearPoint = { year: number; netWorth: number; homeEquity: number; savings: number; otherDebt: number; liquid: number };
export type PathResult = { path: PathID; points: YearPoint[]; payoffMonth: number | null; debtsFreeMonth: number | null;
  mortgageInterest: number; otherInterest: number; end: number; low: number; high: number };

type DS = { name: string; balance: number; apr: number; min: number; minPayment: number };

export function simulate(p: PathID, i: Inputs, ir = i.indexReturn, iir = i.iulIndexReturn): PathResult {
  const r = monthlyRate(i), M = mortgagePayment(i);
  let bal = i.balance;
  const debts: DS[] = i.debts.filter((d) => d.balance > 0).map((d) => ({ name: d.name, balance: d.balance, apr: d.apr, min: Math.max(d.minPayment, 0), minPayment: d.minPayment }));
  const extra = p === "I" ? M / 12 : i.extra;
  const budget = M + debts.reduce((s, d) => s + d.min, 0) + extra;
  const main = makeAccount(p, i, ir, iir), invest = makeAccount("B", i, ir, iir), spill = makeAccount("H", i, ir, iir);
  if (!i.afterTax) { main.tax = invest.tax = spill.tax = { kind: "none" }; }
  let ibondThisYear = 0, mortInterest = 0, otherInterest = 0;
  let payoff: number | null = bal <= 0 ? 0 : null;
  let debtsFree: number | null = debts.length === 0 ? 0 : null;
  const points: YearPoint[] = [];
  const record = (year: number) => {
    const saved = main.net(i.afterTax) + invest.net(i.afterTax) + spill.net(i.afterTax);
    const liquid = main.reachable(year, i.afterTax) + invest.reachable(year, i.afterTax) + spill.reachable(year, i.afterTax);
    const equity = i.balance - bal, other = debts.reduce((s, d) => s + d.balance, 0);
    points.push({ year, netWorth: equity + saved - other, homeEquity: equity, savings: saved, otherDebt: other, liquid });
  };
  record(0);
  const payPrincipal = (x: number) => { const a = Math.min(bal, x); bal -= a; return x - a; };
  const payDebts = (x: number) => {
    let left = x;
    const order = debts.map((_, k) => k).filter((k) => debts[k].balance > 0.005)
      .sort((a, b) => (i.debtOrder === "avalanche" ? debts[b].apr - debts[a].apr : debts[a].balance - debts[b].balance));
    for (const k of order) { if (left <= 0) break; const a = Math.min(debts[k].balance, left); debts[k].balance -= a; left -= a; }
    return left;
  };
  const H = horizonMonths(i);
  for (let m = 1; m <= H; m++) {
    const year = Math.floor((m - 1) / 12);
    let spentM = 0;
    if (bal > 0) { const int = bal * r, due = Math.min(M, bal + int); bal += int - due; mortInterest += int; spentM += due; }
    for (const d of debts) if (d.balance > 0) {
      const int = (d.balance * d.apr) / 1200, due = Math.min(d.min, d.balance + int);
      d.balance += int - due; otherInterest += int; spentM += due;
    }
    let left = Math.max(0, budget - spentM);
    switch (p) {
      case "A": case "I": left = payPrincipal(left); invest.deposit(left); break;
      case "N": left = payDebts(left); left = payPrincipal(left); invest.deposit(left); break;
      case "E": { const toHouse = (left * i.splitToPrincipal) / 100; const rest = payPrincipal(toHouse); invest.deposit(left - toHouse + rest); break; }
      case "G2": {
        if (m % 12 === 1) ibondThisYear = 0;
        const a = Math.min(Math.max(0, 10_000 - ibondThisYear), left);
        main.deposit(a); ibondThisYear += a; spill.deposit(left - a); break;
      }
      default: main.deposit(left);
    }
    main.grow(year); invest.grow(year); spill.grow(year);
    if (bal < 0.005) { bal = 0; if (payoff === null) payoff = m; }
    if (debtsFree === null && debts.every((d) => d.balance < 0.005)) debtsFree = m;
    if (m % 12 === 0) { main.yearEnd(); invest.yearEnd(); spill.yearEnd(); record(m / 12); }
  }
  const end = points[points.length - 1].netWorth;
  return { path: p, points, payoffMonth: payoff, debtsFreeMonth: debtsFree, mortgageInterest: mortInterest, otherInterest, end, low: end, high: end };
}

export type Comparison = { results: PathResult[]; ranked: PathResult[]; baselineInterest: number; baselinePayoffMonth: number | null; breakEven: number | null };

export function compare(i: Inputs): Comparison {
  const on = paths.filter((p) => i.enabledPaths.includes(p.id)).map((p) => p.id);
  const results = on.map((p) => {
    const r = simulate(p, i);
    const lo = simulate(p, i, i.indexReturn - 3, i.iulIndexReturn - 3).end;
    const hi = simulate(p, i, i.indexReturn + 3, i.iulIndexReturn + 3).end;
    r.low = Math.min(lo, hi, r.end); r.high = Math.max(lo, hi, r.end);
    return r;
  });
  const base = baseline(i);
  return { results, ranked: [...results].sort((a, b) => b.end - a.end), baselineInterest: base.interest, baselinePayoffMonth: base.payoff, breakEven: breakEven(i) };
}

export function baseline(i: Inputs) {
  let bal = i.balance, interest = 0; let payoff: number | null = null;
  const M = mortgagePayment(i), H = horizonMonths(i);
  for (let m = 1; m <= H && bal > 0; m++) {
    const int = bal * monthlyRate(i); bal += int - Math.min(M, bal + int); interest += int;
    if (bal < 0.005) payoff = m;
  }
  return { interest, payoff };
}

/** The yearly return the index fund needs (before its fee) to tie with paying extra principal. */
export function breakEven(i: Inputs): number | null {
  const gap = (x: number) => simulate("B", i, x).end - simulate("A", i, x).end;
  let lo = -2, hi = 25;
  if (!(gap(lo) < 0 && gap(hi) > 0)) return null;
  for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (gap(mid) > 0) hi = mid; else lo = mid; }
  return (lo + hi) / 2 + i.expenseRatio;
}

/** Months until the mortgage balance falls to a target, paying a given extra. */
export function monthsToBalance(target: number, i: Inputs, extra: number): number | null {
  let bal = i.balance;
  if (bal <= target) return 0;
  const M = mortgagePayment(i);
  for (let m = 1; m <= 1200; m++) {
    const int = bal * monthlyRate(i); bal += int - Math.min(M + extra, bal + int);
    if (bal <= target + 0.005) return m;
  }
  return null;
}

export type DebtPlan = { months: number | null; interest: number; order: { name: string; month: number }[] };
export function debtPlan(debtsIn: Debt[], extra: number, order: DebtOrder): DebtPlan {
  const ds = debtsIn.filter((d) => d.balance > 0).map((d) => ({ name: d.name, balance: d.balance, apr: d.apr, min: d.minPayment }));
  if (!ds.length) return { months: 0, interest: 0, order: [] };
  const budget = ds.reduce((s, d) => s + d.min, 0) + extra;
  let interest = 0; const done: { name: string; month: number }[] = [];
  for (let m = 1; m <= 600; m++) {
    let spentM = 0;
    for (const d of ds) if (d.balance > 0) { const int = (d.balance * d.apr) / 1200, due = Math.min(d.min, d.balance + int); d.balance += int - due; interest += int; spentM += due; }
    let left = Math.max(0, budget - spentM);
    const idx = ds.map((_, k) => k).filter((k) => ds[k].balance > 0.005).sort((a, b) => (order === "avalanche" ? ds[b].apr - ds[a].apr : ds[a].balance - ds[b].balance));
    for (const k of idx) { if (left <= 0) break; const a = Math.min(ds[k].balance, left); ds[k].balance -= a; left -= a; }
    for (const d of ds) if (d.balance < 0.005 && !done.some((x) => x.name === d.name)) { d.balance = 0; done.push({ name: d.name, month: m }); }
    if (ds.every((d) => d.balance <= 0)) return { months: m, interest, order: done };
  }
  return { months: null, interest, order: done };
}

// ---------- debt check ----------
export type Grade = "bad" | "gray" | "good";
export const gradeLabel: Record<Grade, string> = { bad: "Bad debt: pay first", gray: "Gray zone: compare", good: "Good debt: fine to keep" };
export const gradeColor: Record<Grade, string> = { bad: "#c0392b", gray: "#c27c00", good: "#1f9d55" };
export function grade(i: Inputs, apr: number, purpose: DebtPurpose): Grade {
  const wasteful = purpose === "spending" || purpose === "losesValue";
  if (apr > i.badCut) return "bad";
  if (apr >= i.goodCut) return wasteful ? "bad" : "gray";
  return wasteful ? "gray" : "good";
}
export function gradeReason(i: Inputs, d: Debt): string {
  const g = grade(i, d.apr, d.purpose);
  if (g === "bad") return d.apr > i.badCut
    ? `At ${pct(d.apr)} it costs more than almost any safe saving earns. Every extra dollar here is a guaranteed ${pct(d.apr)} return.`
    : `It paid for ${d.purpose === "spending" ? "spending" : "something that loses value"}, at a rate above ${pct(i.goodCut)}. Plan it out fast.`;
  if (g === "gray") return `Between ${pct(i.goodCut)} and ${pct(i.badCut)} (or cheap but for something that loses value). Run the side-by-side comparison to decide.`;
  return `Below ${pct(i.goodCut)} and it bought something that holds value or raises income. Extra money usually works harder elsewhere.`;
}

// ---------- next-dollar ladder ----------
export type Step = { id: number; title: string; detail: string; done: boolean; startMonth: number; months: number | null; href: string };
export function ladder(i: Inputs): { steps: Step[]; leftForCompare: number } {
  const s: Step[] = []; let t = 0; let avail = i.extra;
  const monthsFor = (need: number) => (need <= 0 ? 0 : avail > 0 ? Math.ceil(need / avail) : null);
  const need1 = Math.max(0, i.starterGoal - i.emergencySaved), m1 = monthsFor(need1);
  s.push({ id: 1, title: "Small emergency fund", done: need1 <= 0, startMonth: t, months: m1, href: "/plan/ladder",
    detail: need1 <= 0 ? `You have ${money(i.emergencySaved)} saved. Goal ${money(i.starterGoal)} reached.` : `Save ${money(need1)} more to reach ${money(i.starterGoal)}.` });
  t += m1 ?? 0;
  const gap = i.matchGapMonthly;
  s.push({ id: 2, title: "Get the full 401(k) match", done: gap <= 0, startMonth: t, months: gap <= 0 ? 0 : null, href: "/plan/ladder",
    detail: gap <= 0 ? "You already get the full employer match (free money)." : `Raise your 401(k) by ${money(gap)} a month to get the full match. That money comes out of the extra from here on.` });
  avail -= Math.max(0, gap);
  const bad = i.debts.filter((d) => grade(i, d.apr, d.purpose) === "bad" && d.balance > 0);
  const plan = debtPlan(bad, Math.max(0, avail), i.debtOrder);
  const badTotal = bad.reduce((x, d) => x + d.balance, 0);
  s.push({ id: 3, title: "Pay off high-interest debt", done: bad.length === 0, startMonth: t, months: plan.months, href: "/plan/debts",
    detail: bad.length === 0 ? "No bad debt in your debt check." : `${bad.length} debt${bad.length === 1 ? "" : "s"}, ${money(badTotal)} total, ${i.debtOrder === "avalanche" ? "highest rate" : "smallest balance"} first. Interest along the way: ${money(plan.interest)}.` });
  t += plan.months ?? 0;
  avail += bad.reduce((x, d) => x + d.minPayment, 0);
  const goal = i.emergencyMonths * essentialMonthly(i);
  const have = Math.max(i.emergencySaved, need1 > 0 ? i.starterGoal : i.emergencySaved);
  const need4 = Math.max(0, goal - have), m4 = monthsFor(need4);
  s.push({ id: 4, title: "Full emergency fund in high-yield savings", done: need4 <= 0, startMonth: t, months: m4, href: "/plan/ladder",
    detail: `${i.emergencyMonths} months of living costs = ${money(goal)}. ${need4 <= 0 ? "Done." : `Save ${money(need4)} more${bad.length ? ` (with the freed-up debt payments, ${money(avail)} a month).` : "."}`}` });
  t += m4 ?? 0;
  const hr = i.hsaRothEligible && !i.hsaRothDone ? i.hsaRothMonthlyGoal : 0;
  s.push({ id: 5, title: "HSA and Roth IRA", done: hr <= 0, startMonth: t, months: hr <= 0 ? 0 : null, href: "/plan/ladder",
    detail: !i.hsaRothEligible ? "Not eligible (skip)." : i.hsaRothDone ? "Already funding them." : `Put ${money(hr)} a month into an HSA (needs a high-deductible plan) and/or a Roth IRA. 2027 limits: HSA $4,500 self / $9,000 family, IRA $7,500.` });
  avail -= hr;
  const leftForCompare = Math.max(0, avail);
  s.push({ id: 6, title: "Extra principal vs investing", done: false, startMonth: t, months: null, href: "/plan/compare",
    detail: `About ${money(leftForCompare)} a month left for the side-by-side comparison. Gray-zone debt like a 5-8% mortgage is decided here.` });
  return { steps: s, leftForCompare };
}

// ---------- find your extra $ ----------
export function finders(i: Inputs) {
  const n = Math.max(1, Math.round(i.refiMonthsLeft));
  const oldP = payment(i.refiBalance, i.refiRate / 1200, n), newP = payment(i.refiBalance, i.refiNewRate / 1200, n);
  const months = Math.max(1, Math.round(i.btMonths)), fee = (i.btBalance * i.btFeePct) / 100, btPay = (i.btBalance + fee) / months;
  let b = i.btBalance, btInt = 0;
  for (let k = 0; k < months && b > 0; k++) { const int = (b * i.btAPR) / 1200; btInt += int; b = Math.max(0, b + int - btPay); }
  return {
    pmi: i.pmiMonthly,
    insurance: (i.insuranceMonthly * i.insuranceSavePct) / 100,
    tax: (((i.assessedValue * i.appealPct) / 100) * i.millage) / 1000 / 12,
    refi: oldP - newP, refiInterest: (oldP - newP) * n,
    bt: (btInt - fee) / months, btSaved: btInt - fee, btPay, btFee: fee,
    rewards: (i.rewardsSpend * i.rewardsPct) / 100,
  };
}

// ---------- formatting ----------
export const money = (x: number, cents = false) =>
  x.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents ? 2 : 0, minimumFractionDigits: cents ? 2 : 0 });
export function pct(x: number, digits = 2) {
  let t = x.toFixed(digits);
  if (t.includes(".")) t = t.replace(/0+$/, "").replace(/\.$/, "");
  return t + "%";
}
export function short(x: number) {
  const a = Math.abs(x);
  if (a >= 1e6) return `$${(x / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `$${Math.round(x / 1e3)}K`;
  return money(x);
}
export function duration(months: number) {
  const y = Math.floor(months / 12), m = months % 12;
  if (y === 0) return `${m} month${m === 1 ? "" : "s"}`;
  if (m === 0) return `${y} year${y === 1 ? "" : "s"}`;
  return `${y} yr ${m} mo`;
}
export function dateAfter(months: number) {
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function headline(i: Inputs, c: Comparison) {
  const r = c.ranked, years = Math.round(i.horizonYears);
  if (!r.length) return "Turn on at least one path to compare.";
  if (r.length === 1) return `${pathInfo(r[0].path).name} ends with about ${money(r[0].end)} of net worth after ${years} years.`;
  return `Under these assumptions, ${pathInfo(r[0].path).name.toLowerCase()} comes out about ${money(r[0].end - r[1].end)} ahead of ${pathInfo(r[1].path).name.toLowerCase()} after ${years} years.`;
}
export function breakEvenText(i: Inputs, c: Comparison) {
  if (c.breakEven === null) return null;
  return `The index fund has to earn more than ${pct(c.breakEven, 1)} a year (before its ${pct(i.expenseRatio)} fee${i.afterTax && !i.indexInRoth ? ", then taxed" : ""}) to beat paying extra on this ${pct(i.rate)} loan.`;
}

// KJV stewardship verses (checked word for word against the KJV text, 2026-12-18; see ../Concept.md).
export const verses = {
  debt: [
    { ref: "Proverbs 22:7", text: "The rich ruleth over the poor, and the borrower is servant to the lender." },
    { ref: "Romans 13:8", text: "Owe no man any thing, but to love one another: for he that loveth another hath fulfilled the law." },
  ],
  plan: [{ ref: "Luke 14:28", text: "For which of you, intending to build a tower, sitteth not down first, and counteth the cost, whether he have sufficient to finish it?" }],
  saving: [{ ref: "Proverbs 21:20", text: "There is treasure to be desired and oil in the dwelling of the wise; but a foolish man spendeth it up." }],
  diligent: [{ ref: "Proverbs 21:5", text: "The thoughts of the diligent tend only to plenteousness; but of every one that is hasty only to want." }],
  budget: [
    { ref: "Proverbs 3:9", text: "Honour the Lord with thy substance, and with the firstfruits of all thine increase:" },
    { ref: "Proverbs 27:23", text: "Be thou diligent to know the state of thy flocks, and look well to thy herds." },
  ],
  ant: [{ ref: "Proverbs 6:6", text: "Go to the ant, thou sluggard; consider her ways, and be wise:" }],
};
