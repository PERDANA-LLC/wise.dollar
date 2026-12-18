import fs from "node:fs";
import path from "node:path";

// Storage for accounts, sessions, each user's saved plan (their numbers as JSON) and quiz progress.
// Same pattern as ../../wise.ai/web/lib/db.ts.
// - DATABASE_URL set (Vercel with Neon, Supabase or any Postgres): uses Postgres.
// - Not set (local use on the Mac): uses Node's built-in SQLite in ./data/wise-dollar.db.
// SQL is written once with $1, $2 placeholders; SQLite reads them as ?1, ?2.
// Tables are created on first use.

type Params = (string | number | null)[];
type Driver = { kind: "pg" | "sqlite"; query: <T>(sql: string, params?: Params) => Promise<T[]> };

const SCHEMA = {
  pg: `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
            plan TEXT NOT NULL DEFAULT 'free',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at BIGINT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS plans (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS progress (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id INTEGER NOT NULL,
      best_score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, lesson_id)
    );`,
  sqlite: `
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
            plan TEXT NOT NULL DEFAULT 'free',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS plans (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS progress (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id INTEGER NOT NULL,
      best_score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, lesson_id)
    );`,
};

const g = globalThis as unknown as { __wdDriver?: Promise<Driver> };

async function makeDriver(): Promise<Driver> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const sql = postgres(url, { max: 5, prepare: false, idle_timeout: 20 });
    await sql.unsafe(SCHEMA.pg);
    return {
      kind: "pg",
      query: async <T,>(q: string, params: Params = []) => (await sql.unsafe(q, params)) as unknown as T[],
    };
  }
  const { DatabaseSync } = await import("node:sqlite");
  const dir = process.env.WD_DATA_DIR || path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  const d = new DatabaseSync(path.join(dir, "wise-dollar.db"));
  d.exec(SCHEMA.sqlite);
  return {
    kind: "sqlite",
    query: async <T,>(q: string, params: Params = []) =>
      d.prepare(q.replace(/\$(\d+)/g, "?$1")).all(...params) as unknown as T[],
  };
}

const driver = () => (g.__wdDriver ??= makeDriver());
async function q<T>(sql: string, params?: Params) {
  return (await driver()).query<T>(sql, params);
}

// ---------- Data access ----------

export type User = { id: number; email: string; name: string; plan: string };
export type Progress = { lesson_id: number; best_score: number; total: number };

export async function findLogin(email: string) {
  const rows = await q<{ id: number; password_hash: string }>("SELECT id, password_hash FROM users WHERE email = $1", [email]);
  return rows[0];
}

export async function createUser(email: string, name: string, passwordHash: string) {
  const rows = await q<{ id: number }>(
    "INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING id", [email, name, passwordHash]);
  return Number(rows[0].id);
}

export async function createSession(token: string, userId: number, expiresAt: number) {
  await q("INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)", [token, userId, expiresAt]);
}

export async function deleteSession(token: string) {
  await q("DELETE FROM sessions WHERE token = $1", [token]);
}

export async function sessionUser(token: string): Promise<User | null> {
  const rows = await q<User & { expires_at: number | string }>(`
    SELECT u.id, u.email, u.name, u.plan, s.expires_at FROM sessions s
    JOIN users u ON u.id = s.user_id WHERE s.token = $1`, [token]);
  const row = rows[0];
  if (!row || Number(row.expires_at) < Date.now()) return null;
  return { id: Number(row.id), email: row.email, name: row.name, plan: row.plan };
}

export async function getProgress(userId: number): Promise<Progress[]> {
  const rows = await q<Progress>("SELECT lesson_id, best_score, total FROM progress WHERE user_id = $1", [userId]);
  return rows.map((r) => ({ lesson_id: Number(r.lesson_id), best_score: Number(r.best_score), total: Number(r.total) }));
}

export async function saveProgress(userId: number, lessonId: number, score: number, total: number) {
  const best = (await driver()).kind === "pg" ? "GREATEST" : "MAX";
  await q(`
    INSERT INTO progress (user_id, lesson_id, best_score, total) VALUES ($1, $2, $3, $4)
    ON CONFLICT (user_id, lesson_id) DO UPDATE SET
      best_score = ${best}(progress.best_score, excluded.best_score), total = excluded.total`,
    [userId, lessonId, score, total]);
}

export async function emailTaken(email: string) {
  return (await q<{ id: number }>("SELECT id FROM users WHERE email = $1", [email])).length > 0;
}

export async function getPlan(userId: number): Promise<unknown | null> {
  const rows = await q<{ data: string }>("SELECT data FROM plans WHERE user_id = $1", [userId]);
  if (!rows[0]) return null;
  try { return JSON.parse(rows[0].data); } catch { return null; }
}

export async function savePlanData(userId: number, data: string) {
  const now = (await driver()).kind === "pg" ? "now()" : "datetime('now')";
  await q(`INSERT INTO plans (user_id, data) VALUES ($1, $2)
    ON CONFLICT (user_id) DO UPDATE SET data = excluded.data, updated_at = ${now}`, [userId, data]);
}
