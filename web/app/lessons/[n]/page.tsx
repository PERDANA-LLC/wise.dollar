import Link from "next/link";
import { notFound } from "next/navigation";
import { getLesson, getLessons } from "@/lib/lessons";
import { currentUser } from "@/lib/auth";
import { getNotes } from "@/lib/notes";
import { Quiz } from "./Quiz";

export default async function LessonPage({ params, searchParams }:
  { params: Promise<{ n: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { n } = await params;
  const { tab } = await searchParams;
  const lesson = getLesson(Number(n));
  if (!lesson) notFound();
  const user = await currentUser();
  const all = getLessons();
  const i = all.findIndex((l) => l.id === lesson.id);
  const prev = all[i - 1], next = all[i + 1];
  const quiz = tab === "quiz";
  const notes = getNotes().filter((x) => x.lessons.some((l) => l.id === lesson.id));

  return (
    <div className="wrap">
      <p className="muted" style={{ margin: 0 }}>Lesson {lesson.id}</p>
      <h1>{lesson.title}</h1>
      <p><span className="chip" style={{ ["--c" as string]: "#5b4bc4" } as React.CSSProperties}>{lesson.level}</span>{lesson.time && <span className="chip" style={{ ["--c" as string]: "#777" } as React.CSSProperties}>{lesson.time}</span>}</p>
      <div className="tabs">
        <Link href={`/lessons/${lesson.id}`} className={quiz ? "" : "on"}>Read</Link>
        <Link href={`/lessons/${lesson.id}?tab=quiz`} className={quiz ? "on" : ""}>Quiz ({lesson.quiz.length})</Link>
      </div>

      {quiz ? (
        <div className="prose">
          {!user && <p className="banner"><Link href="/signup">Create a free account</Link> to save your score.</p>}
          <Quiz lessonId={lesson.id} items={lesson.quiz} />
        </div>
      ) : (
        <div className="reader">
          <aside className="toc">
            {lesson.sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}
            {notes.length > 0 && <a href="#money-notes">Money notes ({notes.length})</a>}
            <a href="?tab=quiz"><b>Take the quiz →</b></a>
          </aside>
          <article className="prose">
            <div className="intro" dangerouslySetInnerHTML={{ __html: lesson.introHtml }} />
            {lesson.sections.map((s) => (
              <section key={s.id} id={s.id}>
                <h2>{s.title}</h2>
                <div dangerouslySetInnerHTML={{ __html: s.html }} />
              </section>
            ))}
            {notes.length > 0 && (
              <section id="money-notes">
                <h2>The money notes behind this lesson</h2>
                <p className="muted">This lesson is built from these {notes.length} video summaries. Read them as written; the lesson above adds the Wise Dollar check.</p>
                <ul>{notes.map((x) => <li key={x.n}><Link href={`/notes/${x.n}`}>{x.n}. {x.title}</Link></li>)}</ul>
              </section>
            )}
            <p><Link href={`/lessons/${lesson.id}?tab=quiz`} className="btn">Take the quiz</Link></p>
          </article>
        </div>
      )}

      <div className="row" style={{ marginTop: 30 }}>
        {prev ? <Link href={`/lessons/${prev.id}`}>← Lesson {prev.id}</Link> : <span />}
        {next ? <Link href={`/lessons/${next.id}`}>Lesson {next.id} →</Link> : <span />}
      </div>
    </div>
  );
}
