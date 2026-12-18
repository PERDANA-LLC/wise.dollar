"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

type Row = { n: number; title: string; tags: string[]; mins: number; lessons: { id: number; title: string }[] };

export function NoteSearch({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const [lesson, setLesson] = useState("");
  const lessonIds = useMemo(() => [...new Set(rows.flatMap((r) => r.lessons.map((l) => l.id)))].sort((a, b) => a - b), [rows]);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) => (!t || String(r.n) === t || r.title.toLowerCase().includes(t) || r.tags.join(" ").toLowerCase().includes(t))
      && (!lesson || r.lessons.some((l) => String(l.id) === lesson)));
  }, [q, lesson, rows]);
  return (
    <>
      <div className="row" style={{ justifyContent: "flex-start", margin: "16px 0", flexWrap: "wrap" }}>
        <input placeholder="Search the notes (for example: Kiyosaki, dividends, debt, real estate)" value={q}
          onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 520 }} aria-label="Search money notes" />
        <select value={lesson} onChange={(e) => setLesson(e.target.value)} style={{ width: 230 }} aria-label="Lesson">
          <option value="">Used in any lesson</option>
          {lessonIds.map((id) => <option key={id} value={id}>Used in Lesson {id}</option>)}
        </select>
      </div>
      <p className="muted">{list.length} of {rows.length} notes</p>
      <div className="grid">
        {list.map((r) => (
          <Link key={r.n} href={`/notes/${r.n}`} className="card lessonrow">
            <span className="num">{r.n}</span>
            <span style={{ flex: 1 }}><b>{r.title}</b><br />
              <span className="muted" style={{ fontSize: 14 }}>about {r.mins} min · used in {r.lessons.map((l) => `Lesson ${l.id}`).join(", ") || "no lesson yet"}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
