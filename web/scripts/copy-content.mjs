// Copies the lessons (../Lessons) into ./content before a
// build, so the deployed app (Vercel) carries them. The Lessons folder stays the
// one master copy; ./content is generated and not kept in git.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.resolve(root, "..");
const out = path.join(root, "content");

if (!fs.existsSync(path.join(src, "Lessons"))) {
  if (fs.existsSync(path.join(out, "Lessons"))) {
    console.log("copy-content: ../Lessons not found; using the existing ./content");
    process.exit(0);
  }
  console.error("copy-content: ../Lessons not found. On Vercel, set Root Directory to web (public repo) and keep 'Include files outside the root directory' on.");
  process.exit(1);
}
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(src, "Lessons"), path.join(out, "Lessons"), { recursive: true });
console.log(`copy-content: copied ${fs.readdirSync(path.join(out, "Lessons")).length} lesson files into ./content`);
