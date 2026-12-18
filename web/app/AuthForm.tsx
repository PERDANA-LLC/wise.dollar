"use client";
import { useActionState, useEffect, useState } from "react";
import type { FormState } from "./actions";

export function AuthForm({ mode, action }: { mode: "login" | "signup"; action: (s: FormState, f: FormData) => Promise<FormState> }) {
  const [state, formAction, pending] = useActionState(action, {});
  const [guestPlan, setGuestPlan] = useState("");
  useEffect(() => { if (mode === "signup") setGuestPlan(localStorage.getItem("wd-plan") || ""); }, [mode]);
  return (
    <form action={formAction} className="stack">
      {mode === "signup" && <label>Your name<input name="name" required autoComplete="name" /></label>}
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Password<input name="password" type="password" required minLength={mode === "signup" ? 8 : undefined}
        autoComplete={mode === "signup" ? "new-password" : "current-password"} /></label>
      {mode === "signup" && <input type="hidden" name="guestPlan" value={guestPlan} />}
      {mode === "signup" && guestPlan && <p className="muted" style={{ margin: 0, fontSize: 15 }}>The numbers you already typed will be saved to your account.</p>}
      {state.error && <p className="error">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Please wait…" : mode === "signup" ? "Create my free account" : "Log in"}</button>
    </form>
  );
}
