import Link from "next/link";
import { AuthForm } from "../AuthForm";
import { signup } from "../actions";

export default function Signup() {
  return (
    <div className="wrap">
      <h1>Save your plan free</h1>
      <p className="muted">An account keeps your numbers, your debts and your lesson progress. No card needed.</p>
      <AuthForm mode="signup" action={signup} />
      <p>Already have an account? <Link href="/login">Log in</Link></p>
    </div>
  );
}
