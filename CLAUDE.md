# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```sh
npm start              # dev server (astro dev) — no D1 access
npm run build          # type-check + build (astro check && astro build)
npm run lint           # eslint --fix (auto-fixes; no read-only lint mode)
npm run preview        # build + local wrangler pages dev (has D1 access)
npm run deploy         # build + wrangler pages deploy

# DB (Cloudflare D1 via wrangler)
npm run db:migrate     # apply pending migrations to remote D1
npm run db:create      # scaffold new migration file
npm run cf-typegen     # regenerate worker-configuration.d.ts from wrangler bindings
```

No test suite exists.

## Architecture

**Stack:** Astro 5 (SSR, server output) + Cloudflare Pages adapter + D1 (SQLite) database.

**Auth:** HTTP Basic in [src/middleware.ts](src/middleware.ts). Credentials validated against `AUTH_USERS` env var (JSON object `{ "username": "password" }`). On success, `context.locals.username` carries the authenticated user downstream. All routes protected except `/favicon.ico`.

**DB access:** Via `context.locals.runtime.env.DB` (D1Database binding). Only accessed inside Astro Actions ([src/actions/index.ts](src/actions/index.ts)). Raw SQL with `.prepare().bind().first()` / `.all()` / `.raw()`. **All queries filter by `username`** — data is fully isolated per authenticated user.

**Astro Actions:** Four server actions in [src/actions/index.ts](src/actions/index.ts):
- `get` / `save` / `list` — use `accept: 'form'` with Zod input schemas from [src/lib/schema.ts](src/lib/schema.ts); called with `new FormData(form)` from client scripts
- `dates` — JSON action (no `accept`, no `input`); called as `actions.dates()` with no args; returns distinct dates for the authenticated user ordered newest first

Pages call actions via `Astro.getActionResult()` (POST/redirect) or directly from client scripts.

**Pages:**
- `/` — static intro
- `/registro` — search by patient code + date, save vitals (weight, height, BMI auto-calc, gender, waist, CVD risk, systolic/diastolic). Client script at [src/pages/_registro.ts](src/pages/_registro.ts) handles live BMI/CVD computation.
- `/reporte` — `<select>` populated on load by `actions.dates()` (newest first), view table, download XLSX via `/reporte.xlsx?date=YYYY-MM-DD`. Client script at [src/pages/_reporte.ts](src/pages/_reporte.ts).
- `/reporte.xlsx` — API route (`GET`) that calls `actions.list` and streams an ExcelJS workbook.

**Domain logic (`src/lib/`):**
- [calc.ts](src/lib/calc.ts) — `bmi()`, `bmiCategory()`, `cvdRisk()` (gender-specific waist thresholds: male 94/102, female 80/88)
- [schema.ts](src/lib/schema.ts) — Zod schemas (`GetVitalInputSchema`, `SaveVitalInputSchema`, `ListVitalInputSchema`), `VitalRow` interface, `Gender` const enum (`MALE=1`, `FEMALE=2`)
- [report.ts](src/lib/report.ts) — `getReportData()` maps raw D1 rows to `[headers, ...rows]` string arrays for HTML table and XLSX; `listVitalCols` defines the SELECT column order
- [dom.ts](src/lib/dom.ts) — typed wrappers: `$qs`, `$qsa`, `$on`, `$onInput`, `$onSubmit`

**DB schema (`vitals` table):** `id`, `code` (patient ID string), `date` (TEXT, `YYYY-MM-DD`), `gender` (1=M, 2=F), `weight`, `height`, `waist`, `systolic`, `diastolic`, `username`. No timestamp columns.

**Styling:** [simpledotcss](https://simplecss.org/) — classless CSS, no component library.

**Linting:** `@antfu/eslint-config` with tab indentation. Formatting handled by ESLint via `eslint-plugin-format` — no separate Prettier invocation.

## Key conventions

- `gender` encoded as integer: `1` = Masculino, `2` = Femenino — never a string.
- `code` (patient ID) must match `/^\d{1,20}$/` — digits only, 1–20 chars.
- All vital measurement fields nullable in DB and Zod — only `code`, `date`, and `gender` are required at save.
- Upsert logic: `UNIQUE(code, date)` constraint enforces one record per patient per day. If `id` present in form → `UPDATE`, else `INSERT`. Both queries end with `RETURNING id`.
- Blood pressure stored as two separate integers (`systolic`, `diastolic`), not a combined string.
- `worker-configuration.d.ts` is auto-generated — never edit manually, run `npm run cf-typegen`.
