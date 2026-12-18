import Link from "next/link";
import { getLessons } from "@/lib/lessons";
import { currentUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Lessons() {
  const user = await currentUser();
  const progress = new Map(user ? (await getProgress(user.id)).map((p) => [p.lesson_id, p]) : []);
  return (
    <div className="wrap">
      <h1>Wise Dollar Learn</h1>
      <p className="muted">Lessons 1 to 8 come from Thomas's Personal Finance webinar; lessons 9 to 17 from his money notes on Robert Kiyosaki, Tom Wheelwright, Warren Buffett and others, each with a Wise Dollar check of the risks and numbers. Each has a short read, a “Try it in Wise Dollar” box and a 5-question quiz. Education only, not financial, tax or legal advice.</p>
      <p><Link href="/notes">Read all 85 money notes →</Link> <span className="muted">The video summaries lessons 9 to 17 are built from.</span></p>
      <div className="grid">
        {getLessons().map((l) => { const p = progress.get(l.id); return (
          <Link key={l.id} href={`/lessons/${l.id}`} className="card lessonrow">
            <span className={`num ${p ? "done" : ""}`}>{p ? "✓" : l.id}</span>
            <span style={{ flex: 1 }}><b>Lesson {l.id}: {l.title}</b><br />
              <span className="chip" style={{ ["--c" as string]: "#5b4bc4" } as React.CSSProperties}>{l.level}</span>{l.time && <span className="chip" style={{ ["--c" as string]: "#777" } as React.CSSProperties}>{l.time}</span>}</span>
            {p && <span className="muted">Quiz {p.best_score}/{p.total}</span>}
          </Link>
        ); })}
      </div>
    </div>
  );
}
