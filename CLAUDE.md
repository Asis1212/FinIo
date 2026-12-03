# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start Vite dev server (port 5173, proxies /api to localhost:8888)
npm run build      # Production build to dist/
npm run preview    # Preview production build
npm run db:push    # Push schema changes to Neon DB via drizzle-kit
npm run db:studio  # Open Drizzle Studio (DB browser)
```

There are no tests. ESLint is configured (`eslint.config.js`) but has no npm script — run `npx eslint src/` manually.

**Local development**: The Vite dev server proxies `/api/*` to `http://localhost:8888`. You need a local serverless function runner (Netlify Dev / Vercel Dev) on port 8888 to serve the API, or the app will fail to load data. The `.env.local` file must contain `POSTGRES_URL` or `DATABASE_URL` pointing to a Neon database.

## Architecture

This is a Hebrew-language RTL personal finance app for two people (Elad + Noya), deployed to Vercel. It has a dark theme throughout (`#0d1117` background).

### State management

All app state lives in `App.jsx`. There is no Redux, Zustand, or Context — props are passed down through `Body.jsx` to pages. The pattern for every state slice is:

1. `App.jsx` holds the state and an optimistic update handler (e.g. `handleSetCategories`)
2. The handler calls the API **fire-and-forget** (`.catch(console.error)`) after updating local state
3. Pages receive both the data and the setter via props

**Recurring transactions are virtual**: `recurringTemplates` from the DB are merged into `visibleTransactions` at render time in `App.jsx` with synthetic IDs like `recurring-{templateId}-{cycleLabel}`. They are never persisted as individual transactions. Code that handles transaction IDs must check for the `_isRecurringVirtual` flag and the `recurring-` prefix.

### Routing

Navigation is page-string based, not URL-based. `App.jsx` holds `pageItem` state; `Navbar.jsx` and pages call `setActivityPage(pageName)`. Pages: `dashboard`, `add`, `edit`, `history`, `recurring`, `add-recurring`, `edit-recurring`, `categories`, `profile`. The `Body.jsx` component dispatches to the right page component.

`TransactionForm` is reused for add/edit of both regular and recurring transactions. The `recurringLocked` prop forces the recurring toggle on.

### Billing cycles

The app supports custom monthly cycle start days (not just calendar months). `profile.monthCycleDay` (default 1) controls this. All cycle logic is in `src/utils/monthUtils.js`:
- `getCycleLabel(dateStr, cycleDay)` → Hebrew month string used as cycle identifier
- `isInCycle(dateStr, cycleLabel, cycleDay)` → membership check
- `getCycleStartIso(cycleLabel, cycleDay)` → ISO date of cycle start (used for recurring virtual transactions)

Cycle labels are Hebrew strings (e.g. `"ספטמבר 2026"`). They are used as keys/identifiers throughout — do not change their format.

### Backend (Vercel Serverless Functions)

API handlers live in `api/`. Vercel routes them from the `api/` directory:
- `api/profile.js` — GET/PUT, single row (id=1 always)
- `api/budgets.js` — GET/PUT (upsert by categoryId), returns `{ [categoryId]: amount }` object
- `api/categories/index.js` + `api/categories/[id].js` — CRUD
- `api/transactions/index.js` + `api/transactions/[id].js` — CRUD
- `api/recurring/index.js` + `api/recurring/[id].js` — CRUD

Database: Neon (serverless Postgres) via Drizzle ORM. Schema is in `db/schema.js`. The `db/index.js` connects using `POSTGRES_URL` or `DATABASE_URL` env var.

**Installment transactions** share a UUID in `installmentId` with `installmentIndex` (1-based) and `installmentTotal` to track split payments.

### UI stack

- **styled-components v6** for all styling — no CSS modules, no Tailwind. Styled components are defined at the bottom of each file.
- **React 19** with hooks only (no class components)
- Color palette: `#22d3a5` (green/income), `#f472b6` (pink/expense), `#6366f1` (indigo/accent), `#0d1117` (bg), `#161b27` (card bg), `#8b9dc3` (muted text)

### PDF export

`src/utils/exportReport.js` builds an HTML report string, renders it off-screen via `html2canvas`, then saves as PDF with `jsPDF`. The report is always RTL Hebrew. It supports both single-month and all-time modes.
