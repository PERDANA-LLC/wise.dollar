import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { logout } from "./actions";

export const metadata: Metadata = {
  title: "Wise Dollar",
  description: "Pay down the mortgage, or put that same extra money to work? Your real numbers, side by side, honestly.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body>
        <header className="top">
          <div className="wrap row">
            <Link href="/" className="brand">Wise <span>Dollar</span></Link>
            <nav>
              <Link href="/plan">Calculator</Link>
              <Link href="/plan/compare">Compare</Link>
              <Link href="/lessons">Learn</Link>
              <Link href="/notes">Money notes</Link>
              <Link href="/pricing">Pricing</Link>
              {user ? (
                <>
                  <Link href="/dashboard" className="btn small">My plan</Link>
                  <form action={logout}><button className="link">Log out</button></form>
                </>
              ) : (
                <>
                  <Link href="/login">Log in</Link>
                  <Link href="/signup" className="btn small">Start free</Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap">
            Wise Dollar · Education and scenario planning only, not financial, tax or legal advice. Rates from December 2026 sources; recheck before deciding.
            <br /><em>“For which of you, intending to build a tower, sitteth not down first, and counteth the cost…?”</em> Luke 14:28 (KJV)
          </div>
        </footer>
      </body>
    </html>
  );
}
