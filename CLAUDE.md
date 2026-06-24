# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```sh
npm start              # dev server (astro dev)
npm run build          # type-check + build (astro check && astro build)
npm run lint           # eslint
npm run lint:fix       # eslint --fix
npm run preview        # build + local wrangler pages dev
npm run deploy         # build + wrangler pages deploy

# DB (Cloudflare D1 via wrangler)
npm run db:migrate     # apply pending migrations to remote D1
npm run db:create      # scaffold new migration file
npm run cf-typegen     # regenerate worker-configuration.d.ts from wrangler bindings
```

No test suite exists.

## Architecture

**Stack:** Astro 5 (SSR, server output) + Cloudflare Pages adapter + D1 (SQLite) database.

**Auth:** HTTP Basic in [src/middleware.ts](src/middleware.ts). Password = today's date reversed (`DDMMYYYY`). On success, username stored in an httpOnly cookie (`camsalme`). All routes protected except `/favicon.ico`. `context.locals.username` carries the authenticated user downstream.

**DB access:** Via `context.locals.runtime.env.DB` (D1Database binding). Only accessed inside Astro Actions (`src/actions/index.ts`). Raw SQL with `.prepare().bind().first()` / `.all()`. Timestamps stored as Unix seconds (`INTEGER`).

**Astro Actions (`src/actions/`):** Three server actions — `get` (fetch single vital by code+date), `save` (upsert vital), `report` (fetch all vitals for a date). All accept `form` input validated with Zod schemas from [src/actions/schema.ts](src/actions/schema.ts). Pages call actions via `Astro.getActionResult()` (POST/redirect pattern).

**Pages:**
- `/` — static intro
- `/registro` — search by patient code + date, then save vitals (weight, height, BMI auto-calc, gender, waist, cardiovascular risk, blood pressure). Client script at [src/pages/_registro.ts](src/pages/_registro.ts) handles live BMI/risk computation.
- `/reporte` — select date, view table, download XLSX via `/reporte.xlsx?date=YYYY-MM-DD`
- `/reporte.xlsx` — API route that calls the `report` action and streams an ExcelJS workbook

**Domain logic (`src/lib/`):**
- [calc.ts](src/lib/calc.ts) — `bmi()`, `bmiCategory()`, `waistRisk()` (gender-specific thresholds)
- [date.ts](src/lib/date.ts) — timezone-aware helpers (timezone = `America/Lima` from [src/consts.ts](src/consts.ts)). `dayRange()` returns `[unixStart, unixEnd]` for a date in local time. `todayDate()` = `YYYY-MM-DD`. Password check uses `todayDate().split('-').reverse().join('')`.

**DB schema (`vitals` table):** `id`, `code` (patient ID string), `weight`, `height`, `gender` (1=M, 2=F), `waist`, `pressure` (text, `"120/80"` format), `user` (operator username), `created_at`/`updated_at` (unix seconds).

**Styling:** [simpledotcss](https://simplecss.org/) — classless CSS, no component library.

## Key conventions

- `gender` encoded as integer: `1` = Masculino, `2` = Femenino (not a string enum).
- All optional vital fields nullable in DB and in Zod schemas — only `code` and `gender` are required at save.
- Upsert logic: if `id` present in form → `UPDATE`, else `INSERT`. Both return `RETURNING id`.
- D1 errors detected by `message.startsWith('D1_ERROR: ')` in the `raise()` helper.
- `worker-configuration.d.ts` is auto-generated — never edit manually, run `npm run cf-typegen`.
