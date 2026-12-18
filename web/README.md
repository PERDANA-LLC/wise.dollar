# Wise Dollar web app (SaaS, v0.1, "Decide")

Started 2026-12-18. Next.js 16 (App Router, TypeScript), built like ../../wise.ai/web. Storage: Postgres when `DATABASE_URL` is set (for Vercel, e.g. Neon), otherwise Node's built-in SQLite file (local use). Education and scenario planning only, not financial advice.

## What works now

- **Landing page** with a live example answer, **Pricing** (suggested plans, marked "beta, not on sale"), **sign up / log in / log out** (scrypt passwords, 30-day session cookie).
- **Calculator (/plan)**, usable without an account. Guests' numbers are saved in the browser; signed-in users' numbers are saved to their account (and numbers typed before signing up carry over).
  - Overview: headline answer, break-even return, debt-free countdown with milestones, tiles.
  - Compare paths: 13 version-1 paths, net worth chart, scorecard (worst/best, mortgage-free date, interest saved, money you can reach in years 1/5/10), trade-offs, IUL questions.
  - What-if timeline, Next-dollar ladder, Cash flow and budget (3 budget styles, sinking funds, 12-month forecast with three-paycheck months, bank CSV plan vs actual read in the browser only), Debt check, Find your extra $, Rates & assumptions.
  - Stewardship mode (KJV) toggle.
- **Learn**: the 17 lessons from ../Lessons (1-8 webinar, 9-17 from the money notes) with quizzes; signed-in learners' scores are saved. "Notes for Thomas" sections are hidden.
- **My plan dashboard**: saved plan summary, next ladder step, lesson progress.

The math in `lib/engine.ts` is a line-for-line port of the Wise Dollar Mac app's engine. `npm run check` prints the Concept.md worked example; it matches the Mac app exactly (payment $1,995.91, payoff 247 months, $151,521 interest saved, biweekly 285 months).

- **Money notes (/notes)**: all 85 of Thomas's money video summary notes (MoneyNotes/ at the repo root, published from his brain with the same cleanup as the public money.N sites): search, filter by lesson, each note with its video link and the lessons that use it. Lessons 9 to 17 list the notes they are built from.

## Run it on this Mac

```bash
npm install
npm run build
npm start
```

Then open http://localhost:3200 (Wise AI uses 3100). `npm run dev` for live editing. The local database is `data/wise-dollar.db` (not in git). A local test account is in `data/test-account.txt`.

Settings (optional): `DATABASE_URL` (Postgres; empty = local SQLite), `WD_CONTENT_DIR` (folder holding Lessons/), `WD_DATA_DIR` (SQLite folder, default `./data`).

Lessons: before every build or dev start, `scripts/copy-content.mjs` copies ../Lessons into `./content` (not in git) and the app ships that folder. ../Lessons stays the one master copy.

## Deploy to Vercel (steps for Thomas)

Import the public repo PERDANA-LLC/wise.dollar in Vercel, set Root Directory to `web`, keep "Include files outside the root directory in the Build Step" on (the build copies ../Lessons), add a Neon Postgres database (adds `DATABASE_URL`; tables are created on first use), and deploy. The public repo is updated from Thomas's brain with `../publish-public.sh "message"`.

## Not built yet

1. Payments (Stripe) for Pro and Professional plans; email (verify, password reset, monthly check-in).
2. Printable one-page plan (PDF), several saved scenarios, Monte Carlo, historical S&P replay, IUL illustration upload and analyzer.
3. Credit builder and repair; version 2 paths (HELOC, refinance/recast, 401(k)/Roth, HSA, real estate, 529).
4. White-label for brokers and advisors; privacy policy and terms; a CPA/CFP review of the math and an attorney review before charging.

Screenshots: screenshots/web-home.png, web-compare.png, web-cashflow.png.
