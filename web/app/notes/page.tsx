import { getNotes } from "@/lib/notes";
import { NoteSearch } from "@/components/NoteSearch";

export const metadata = { title: "Money notes · Wise Dollar" };

export default function Notes() {
  const rows = getNotes().map((x) => ({ n: x.n, title: x.title, tags: x.tags, mins: Math.max(1, Math.round(x.words / 200)), lessons: x.lessons }));
  return (
    <div className="wrap">
      <h1>Money notes</h1>
      <p className="muted">Thomas&apos;s 85 summary notes of money videos (Robert Kiyosaki, Tom Wheelwright, infinite banking, dividends, real estate and more). Wise Dollar lessons 9 to 17 are built from them; each note shows which lessons use it. Summary notes, not financial advice.</p>
      <NoteSearch rows={rows} />
    </div>
  );
}
