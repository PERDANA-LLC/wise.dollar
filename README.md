# Wise Dollar

Pay down the mortgage, or put that same extra money to work? Wise Dollar answers that question for one family's real numbers, side by side, honestly: extra principal versus an index fund, a fixed annuity (MYGA), an indexed universal life policy (IUL), Treasuries, I bonds, high-yield savings, CDs, money market, T-bills, biweekly payments and paying other debts first. Same dollars, same years, after tax, with the trade-offs in plain words.

Version 1, "Decide": the side-by-side comparison, a what-if timeline, a debt-free countdown, the next-dollar ladder, cash flow and budget, a debt check (good, gray or bad debt), "find your extra $", seventeen short lessons with quizzes, and an optional KJV stewardship mode.

Education and scenario planning only, not financial, tax or legal advice. Rates in the app are from December 2026 sources; recheck before deciding. Wise Dollar sells no insurance or annuities and takes no commissions.

## What is here

- `web/`: the Wise Dollar web app (Next.js). See `web/README.md`.
- `MoneyNotes/`: the 85 money notes (video summaries) the web app shows under Money notes; `notes.json` lists them with their video links and the lessons that use them.
- `Lessons/`: the Wise Dollar Learn lessons, one Markdown file each, with a quiz and answer key. The web app reads them.

## Run the web app

```bash
cd web
npm install
npm run build
npm start
```

Open http://localhost:3200. With no `DATABASE_URL` it stores accounts and saved plans in a local SQLite file; set `DATABASE_URL` to a Postgres database for hosting (Vercel with Neon). `npm run check` prints a worked example of the math.

## Deploy on Vercel

Import this repo in Vercel, set the Root Directory to `web`, keep "Include files outside the root directory in the Build Step" on, add a Neon Postgres database (it sets `DATABASE_URL`), and deploy.
