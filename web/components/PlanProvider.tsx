"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { compare, defaultInputs, normalize, type Comparison, type Inputs } from "@/lib/engine";
import { savePlan } from "@/app/actions";

type Ctx = { i: Inputs; set: (patch: Partial<Inputs>) => void; c: Comparison; loggedIn: boolean; reset: () => void };
const PlanCtx = createContext<Ctx | null>(null);
export const usePlan = () => useContext(PlanCtx)!;

/** Holds the user's numbers. Guests: saved in this browser. Signed in: saved to their account. */
export function PlanProvider({ initial, loggedIn, children }: { initial: unknown | null; loggedIn: boolean; children: React.ReactNode }) {
  const [i, setI] = useState<Inputs>(() => normalize(initial));
  const [status, setStatus] = useState(loggedIn ? "Saved to your account" : "");
  const last = useRef(JSON.stringify(normalize(initial)));   // what is already saved

  useEffect(() => {
    if (loggedIn) return;
    const s = localStorage.getItem("wd-plan");
    if (s) { try { const v = normalize(JSON.parse(s)); last.current = JSON.stringify(v); setI(v); setStatus("Saved in this browser"); } catch { /* ignore */ } }
  }, [loggedIn]);

  useEffect(() => {
    const json = JSON.stringify(i);
    if (json === last.current) return;          // nothing new to save
    if (!loggedIn) { localStorage.setItem("wd-plan", json); last.current = json; setStatus("Saved in this browser"); return; }
    setStatus("Saving…");
    const t = setTimeout(() => savePlan(json).then((r) => { if (r.saved) last.current = json; setStatus(r.saved ? "Saved to your account" : "Not saved"); }), 700);
    return () => clearTimeout(t);
  }, [i, loggedIn]);

  const c = useMemo(() => compare(i), [i]);
  const value: Ctx = { i, c, loggedIn, set: (p) => setI((old) => ({ ...old, ...p })), reset: () => setI(structuredClone(defaultInputs)) };
  return (
    <PlanCtx.Provider value={value}>
      <PlanNav status={status} loggedIn={loggedIn} stewardship={i.stewardship} onSteward={(v) => value.set({ stewardship: v })} />
      {children}
    </PlanCtx.Provider>
  );
}

const tabs = [
  ["/plan", "Overview"], ["/plan/compare", "Compare paths"], ["/plan/timeline", "What-if timeline"], ["/plan/ladder", "Next-dollar ladder"],
  ["/plan/cashflow", "Cash flow"], ["/plan/debts", "Debt check"], ["/plan/find", "Find your extra $"], ["/plan/settings", "Rates & assumptions"],
];

function PlanNav({ status, loggedIn, stewardship, onSteward }: { status: string; loggedIn: boolean; stewardship: boolean; onSteward: (v: boolean) => void }) {
  const path = usePathname();
  return (
    <div className="subnav">
      {tabs.map(([href, label]) => <Link key={href} href={href} className={path === href ? "on" : ""}>{label}</Link>)}
      <span className="spacer" />
      <label className="check" style={{ fontSize: 14 }}><input type="checkbox" checked={stewardship} onChange={(e) => onSteward(e.target.checked)} /> Stewardship mode (KJV)</label>
      <span className="savestate">{status}{!loggedIn && <> · <Link href="/signup">save to an account</Link></>}</span>
    </div>
  );
}
