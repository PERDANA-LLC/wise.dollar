import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { contentDir } from "./lessons";

// Thomas's 85 money notes (Projects/money.notes, also public as the money.N sites),
// exported into ../MoneyNotes and copied into ./content/MoneyNotes before each build.
// The text is shown as written: summary notes of videos, not financial advice.

export type NoteLesson = { id: number; title: string };
export type Note = { n: number; title: string; tags: string[]; source: string; site: string; words: number; lessons: NoteLesson[] };

const dir = () => {
  const bundled = path.join(contentDir(), "MoneyNotes");
  return fs.existsSync(bundled) ? bundled : path.resolve(process.cwd(), "..", "MoneyNotes");
};

let cache: { at: number; notes: Note[] } | null = null;
export function getNotes(): Note[] {
  if (cache && Date.now() - cache.at < 5000) return cache.notes;
  let notes: Note[] = [];
  try { notes = JSON.parse(fs.readFileSync(path.join(dir(), "notes.json"), "utf8")).notes; } catch { notes = []; }
  cache = { at: Date.now(), notes };
  return notes;
}

export const getNote = (n: number) => getNotes().find((x) => x.n === n);

export function noteHtml(n: number) {
  try {
    const html = marked.parse(fs.readFileSync(path.join(dir(), `${n}.md`), "utf8"), { async: false }) as string;
    return html.replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
  } catch {
    return null;
  }
}
