import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

// Lessons are the Markdown files in Projects/wise.dollar/Lessons. They are read on
// each request (with a short cache), so a new or edited lesson shows up without
// a code change. Same format rules as the Mac app (see ../app/README.md).

export type QuizItem = { question: string; answer: string };
export type Section = { id: string; title: string; html: string };
export type Lesson = {
  id: number;
  fileName: string;
  title: string;
  introHtml: string;
  level: string;
  time?: string;
  sections: Section[];
  quiz: QuizItem[];
};

// Where Lessons/ lives: WD_CONTENT_DIR, else ./content (copied in at build time by
// scripts/copy-content.mjs), else the project folder one level up (local use).
export const contentDir = () => {
  if (process.env.WD_CONTENT_DIR) return process.env.WD_CONTENT_DIR;
  const bundled = path.join(process.cwd(), "content");
  return fs.existsSync(path.join(bundled, "Lessons")) ? bundled : path.resolve(process.cwd(), "..");
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Rewrite links between lessons ("Lesson-02-....md", "../Lesson-Plan.md") to app routes.
function fixLinks(html: string) {
  return html.replace(/href="([^"]+?\.md)"/g, (_m, href: string) => {
    const name = href.split("/").pop() || "";
    const n = name.match(/^Lesson-(\d+)/);
    if (n) return `href="/lessons/${Number(n[1])}"`;
        return `href="#"`;
  })
    // Money note sites (money.N) open inside the app.
    .replace(/href="https:\/\/perdana-llc\.github\.io\/money\.(\d+)\/?"/g, 'href="/notes/$1"')
    .replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
}

export const md = (text: string) => fixLinks(marked.parse(text, { async: false }) as string);

export function parseQuiz(lines: string[]): QuizItem[] {
  const questions: string[] = [];
  let answerLine = "";
  for (const raw of lines) {
    const t = raw.trim();
    if (t.startsWith("Answer key:")) answerLine = t.slice("Answer key:".length);
    else {
      const m = t.match(/^\d+\.\s+(.*)$/);
      if (m) questions.push(m[1]);
    }
  }
  const answers: string[] = [];
  let rest = answerLine;
  for (let n = 1; n <= questions.length; n++) {
    const start = rest.indexOf(`${n}. `);
    if (start < 0) break;
    rest = rest.slice(start + `${n}. `.length);
    const stop = n < questions.length ? rest.indexOf(` ${n + 1}. `) : -1;
    if (stop >= 0) {
      answers.push(rest.slice(0, stop).trim());
      rest = rest.slice(stop);
    } else {
      answers.push(rest.trim());
      break;
    }
  }
  return questions.map((q, i) => ({ question: q, answer: answers[i] ?? "See the lesson." }));
}

export function parseLesson(fileName: string, text: string): Lesson | null {
  const id = Number(fileName.split("-")[1]) || 0;
  const lines = text.split(/\r?\n/);
  const titleLine = lines.find((l) => l.startsWith("# "));
  if (!titleLine) return null;
  const title = titleLine.slice(2).replace(/^Wise Dollar Lesson \d+:\s*/, "");

  const intro: string[] = [];
  const sections: { title: string; lines: string[] }[] = [];
  for (const line of lines) {
    if (line === titleLine) continue;
    if (line.startsWith("## ")) sections.push({ title: line.slice(3), lines: [] });
    else if (sections.length) sections[sections.length - 1].lines.push(line);
    else intro.push(line);
  }

  const meta = intro.find((l) => l.includes("Level:")) ?? "";
  const level = (meta.match(/Level: ([^.]+)\./)?.[1] ?? "").replace(/^./, (c) => c.toUpperCase());
  const time = meta.match(/Time: ([^.]+)\./)?.[1];

  let quiz: QuizItem[] = [];
  const read: Section[] = [];
  for (const s of sections) {
    if (s.title.toLowerCase().startsWith("quiz")) quiz = parseQuiz(s.lines);
    else if (/^notes for thomas/i.test(s.title)) continue; // teacher-only, not shown to learners
    else read.push({ id: slug(s.title), title: s.title, html: md(s.lines.join("\n")) });
  }
  return { id, fileName, title, introHtml: md(intro.join("\n")), level, time, sections: read, quiz };
}

let cache: { at: number; lessons: Lesson[] } | null = null;

export function getLessons(): Lesson[] {
  if (cache && Date.now() - cache.at < 5000) return cache.lessons;
  const dir = path.join(contentDir(), "Lessons");
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((f) => /^Lesson-\d+.*\.md$/.test(f)).sort();
  } catch {
    files = [];
  }
  const lessons = files
    .map((f) => parseLesson(f, fs.readFileSync(path.join(dir, f), "utf8")))
    .filter((l): l is Lesson => !!l);
  cache = { at: Date.now(), lessons };
  return lessons;
}

export const getLesson = (id: number) => getLessons().find((l) => l.id === id);

