"use client";
import { useEffect, useRef, useState } from "react";
import { finishQuiz } from "@/app/actions";
import type { QuizItem } from "@/lib/lessons";

export function Quiz({ lessonId, items }: { lessonId: number; items: QuizItem[] }) {
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [marks, setMarks] = useState<Record<number, boolean>>({});
  const [saved, setSaved] = useState<boolean | null>(null);
  const score = Object.values(marks).filter(Boolean).length;
  const allMarked = items.length > 0 && Object.keys(marks).length === items.length;

  const mark = (i: number, right: boolean) => setMarks((m) => ({ ...m, [i]: right }));
  const lastSaved = useRef<number | null>(null);

  // Save once every question is marked, and again if a mark changes the score.
  useEffect(() => {
    if (!allMarked || lastSaved.current === score) return;
    lastSaved.current = score;
    finishQuiz(lessonId, score).then((r) => setSaved(r.saved));
  }, [allMarked, score, lessonId]);

  if (items.length === 0) return <p className="muted">This lesson has no quiz yet.</p>;
  return (
    <div className="grid">
      <p className="muted">Write your answer, then show the answer and mark yourself honestly.</p>
      {items.map((q, i) => (
        <div key={i} className="card">
          <b>{i + 1}. {q.question}</b>
          <textarea rows={2} placeholder="Your answer" style={{ marginTop: 8 }} />
          {shown.has(i) ? (
            <div className="answer">
              💡 {q.answer}
              <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                <button className={`btn small ${marks[i] === true ? "" : "ghost"}`} onClick={() => mark(i, true)}>✓ I got it</button>
                <button className={`btn small ${marks[i] === false ? "" : "ghost"}`} onClick={() => mark(i, false)}>↺ Not yet</button>
              </div>
            </div>
          ) : (
            <p style={{ margin: "8px 0 0" }}><button className="btn small ghost" onClick={() => setShown((s) => new Set(s).add(i))}>Show answer</button></p>
          )}
        </div>
      ))}
      {allMarked && (
        <div className="card">
          <b style={{ fontSize: 22 }}>{score === items.length ? "⭐ " : ""}You got {score} of {items.length}.</b>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            {score === items.length ? "Well done. Lesson finished." : "Lesson finished. Read the parts you missed again, then try once more."}
            {saved === true && " Your score is saved."}
          </p>
          <p><button className="btn small ghost" onClick={() => { setShown(new Set()); setMarks({}); setSaved(null); lastSaved.current = null; }}>Try again</button></p>
        </div>
      )}
    </div>
  );
}
