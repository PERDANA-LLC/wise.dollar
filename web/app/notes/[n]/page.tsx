import Link from "next/link";
import { notFound } from "next/navigation";
import { getNote, getNotes, noteHtml } from "@/lib/notes";

type P = { params: Promise<{ n: string }> };

export async function generateMetadata({ params }: P) {
  const note = getNote(Number((await params).n));
  return { title: note ? `${note.title} · Money notes · Wise Dollar` : "Wise Dollar" };
}

export default async function NotePage({ params }: P) {
  const note = getNote(Number((await params).n));
  const html = note ? noteHtml(note.n) : null;
  if (!note || !html) notFound();
  const all = getNotes();
  const k = all.findIndex((x) => x.n === note.n);
  const prev = all[k - 1], next = all[k + 1];
  return (
    <div className="wrap">
      <p className="muted" style={{ margin: 0 }}><Link href="/notes">Money notes</Link> · Note {note.n}</p>
      <h1>{note.title}</h1>
      <p className="muted">
        {note.source && <><a href={note.source} target="_blank" rel="noopener">Watch the video</a> · </>}
        <a href={note.site} target="_blank" rel="noopener">Public page money.{note.n}</a>
        {note.lessons.length > 0 && <> · Used in {note.lessons.map((l, i) => (
          <span key={l.id}>{i ? ", " : ""}<Link href={`/lessons/${l.id}`}>Lesson {l.id}</Link></span>))}</>}
      </p>
      <p className="banner">Summary notes of a video, kept as written. Not financial, tax or legal advice. The lessons that use this note add a Wise Dollar check of the risks and numbers.</p>
      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      <div className="row" style={{ marginTop: 30 }}>
        {prev ? <Link href={`/notes/${prev.n}`}>← Note {prev.n}</Link> : <span />}
        {next ? <Link href={`/notes/${next.n}`}>Note {next.n} →</Link> : <span />}
      </div>
    </div>
  );
}
