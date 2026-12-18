import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getPlan, getProgress } from "@/lib/db";
import { getLessons } from "@/lib/lessons";
import { compare, dateAfter, duration, headline, ladder, money, monthsToBalance, normalize, surplus } from "@/lib/engine";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await requireUser();
  const saved = await getPlan(user.id);
  const i = normalize(saved);
  const c = compare(i);
  const payoff = monthsToBalance(0, i, i.extra);
  const next = ladder(i).steps.find((s) => !s.done);
  const lessons = getLessons();
  const progress = new Map((await getProgress(user.id)).map((p) => [p.lesson_id, p]));
  const nextLesson = lessons.find((l) => !progress.has(l.id));
  const s = surplus(i);
  return (
    <div className="wrap">
      <h1>Hi, {user.name.split(" ")[0]}</h1>
      <p className="muted">{saved ? "Your saved plan." : "You haven't saved numbers yet. These are the sample numbers until you change them."} Plan: {user.plan === "free" ? "Free (beta)" : user.plan} · <Link href="/pricing">see plans</Link></p>
      <div className="card">
        <p className="headline">{headline(i, c)}</p>
        {payoff !== null && <p className="big" style={{ fontSize: 30 }}>Mortgage-free in {duration(payoff)} ({dateAfter(payoff)})</p>}
        <div className="btnrow"><Link href="/plan" className="btn">Open my plan</Link><Link href="/plan/compare" className="btn ghost">Compare paths</Link></div>
      </div>
      <div className="stats">
        <a className="stat" href="/plan/cashflow" style={{ ["--c" as string]: s >= 0 ? "#1f9d55" : "#c0392b" } as React.CSSProperties}><small>Monthly surplus</small><b>{money(s)}</b></a>
        <a className="stat" href="/plan/compare"><small>Monthly extra</small><b>{money(i.extra)}</b></a>
        <a className="stat" href="/plan/ladder" style={{ ["--c" as string]: "#2b59c3" } as React.CSSProperties}><small>Next dollar goes to</small><b>{next ? `Step ${next.id}` : "All done"}</b><i>{next?.title}</i></a>
        <a className="stat" href="/lessons" style={{ ["--c" as string]: "#5b4bc4" } as React.CSSProperties}><small>Lessons finished</small><b>{progress.size} of {lessons.length}</b></a>
      </div>
      {nextLesson && <><h2>Up next in Learn</h2><Link href={`/lessons/${nextLesson.id}`} className="card lessonrow"><span className="num">{nextLesson.id}</span><b>{nextLesson.title}</b></Link></>}
    </div>
  );
}
