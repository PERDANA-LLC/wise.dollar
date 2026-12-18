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
      <p className="muted">Eight lessons from Thomas's Personal Finance webinar. Each has a short read, a “Try it in Wise Dollar” box and a 5-question quiz. Education only, not financial, tax or legal advice.</p>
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
