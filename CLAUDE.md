# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Personal Finance Tracker — Project Context

## What this project is
A full-stack browser-based personal finance tracker with a tab-based UI, served by a lightweight Node.js/Express backend. Data is persisted in a local SQLite database (`finance.db`). No authentication, no cloud sync, no external services — everything runs locally.

## How to run
```powershell
cd "C:\Users\musta\Desktop\PROJECTS\Personal Finance"
npm install        # first time only
npm start          # or: node server.js
```
Open **http://localhost:3000**. The terminal must stay open. Press `Ctrl+C` to stop.

> Do NOT open `index.html` directly as a `file://` URL — fetch calls to the API will fail.

`server.js` uses `express.static(__dirname)`, so every file in the project root is served. `demo.html` is accessible at `http://localhost:3000/demo.html` as well as on GitHub Pages.

`finance.db` is gitignored — it holds personal financial data and must never be committed.

## Tech stack
| Layer    | Choice                                      |
|----------|---------------------------------------------|
| Frontend | Vanilla HTML + CSS + JavaScript (ES6+)      |
| Charts   | Chart.js 4.4.0 (CDN)                        |
| Excel    | SheetJS xlsx 0.18.5 (CDN)                   |
| Backend  | Node.js + Express v5                        |
| Database | SQLite via better-sqlite3                   |

## Database schema
```sql
CREATE TABLE IF NOT EXISTS transactions (
  id       TEXT PRIMARY KEY,   -- client-generated: timestamp + random
  date     TEXT NOT NULL,       -- ISO string YYYY-MM-DD
  type     TEXT NOT NULL,       -- "income" | "expense"
  category TEXT NOT NULL,
  amount   REAL NOT NULL,
  note     TEXT NOT NULL DEFAULT ''
)
```

## API endpoints
| Method | Endpoint                    | Description                                        |
|--------|-----------------------------|----------------------------------------------------|
| GET    | `/api/transactions`         | Return all rows, newest first                      |
| POST   | `/api/transactions`         | Insert a new transaction                           |
| PUT    | `/api/transactions/:id`     | Update an existing transaction                     |
| DELETE | `/api/transactions/:id`     | Delete by id                                       |
| POST   | `/api/transactions/bulk`    | Bulk insert; uses INSERT OR IGNORE for dupe guard  |

---

## Frontend architecture
All logic lives in `index.html` — one `<style>` block, HTML body, one `<script>` block. No build step, no bundler.

### CSS approach
All colors are **CSS custom properties** on `:root` (light) overridden by `body.dark` (dark mode). Never add hardcoded color values outside those two blocks — always use a variable.

### Currency formatting
All amounts go through `fmt(n)` — outputs `Rs` prefix with thousands separators (e.g. `Rs 12,500.00`). Never format amounts inline; always call `fmt()`.

### Global state — core app
| Variable | Description |
|---|---|
| `transactions` | In-memory array, reloaded from API after every mutation |
| `activeFilter` | `"all"`, `"YYYY-MM"`, or `"custom"` — scopes the Transactions tab |
| `customDateFrom` | ISO date string for custom range start (`""` when not active) |
| `customDateTo` | ISO date string for custom range end (`""` when not active) |
| `activeTab` | `"dashboard"` or `"transactions"` |
| `pieChartInstance` | Chart.js doughnut instance (updated in-place, never recreated) |
| `barChartInstance` | Chart.js bar chart instance (updated in-place, never recreated) |
| `editingId` | ID of the transaction currently open in the edit modal |
| `searchQuery` | Current search string — applied on top of `activeFilter` |
| `customCategories` | `{income: [], expense: []}` — user-added categories, loaded from `localStorage` |
| `budgets` | `{[category]: amount}` — monthly spending limits per expense category, loaded from `localStorage` |

### Global state — CSV/Excel import
| Variable | Description |
|---|---|
| `importAllRows` | All parsed rows from the uploaded file (never filtered) |
| `importHeaders` | Column name array from the detected header row (may include empty strings for blank cols) |
| `importRawRows` | Data rows after the header row, non-empty only |
| `importHeaderRowIdx` | Detected (or user-overridden) header row index into `importAllRows` |
| `importDetectedMeta` | `{name, account, iban, bank}` extracted from rows above the header |
| `importAmtMode` | `"two"` (separate Debit/Credit cols) or `"one"` (single Amount col) |
| `importReviewRows` | Processed rows shown in the Step 2 review table |
| `importSkippedBalance` | Count of Opening/Closing Balance rows auto-skipped during processing |

### Key functions — core app
| Function | Description |
|---|---|
| `loadTransactions()` | async — fetches `/api/transactions`, populates `transactions` |
| `renderAll()` | Calls renderTable, renderSummary, renderChart, renderDashboard, renderTrends |
| `getFiltered()` | Returns `transactions` filtered by `activeFilter`/custom range then `searchQuery` |
| `renderFilter()` | Rebuilds month dropdown from unique months in data; adds "Custom Range…" option |
| `handleFilter()` | Shows/hides custom date inputs when `activeFilter === "custom"` |
| `handleCustomDate()` | Updates `customDateFrom`/`customDateTo`, calls `updateFilterBadge` + `renderAll` |
| `renderDashboard()` | Current-month summary cards, budget-aware spending list, last 5 transactions |
| `renderTrends()` | Grouped bar chart — last 6 months income vs expenses |
| `switchTab(tab)` | Shows/hides views, toggles tab active state, shows/hides Export button |
| `toggleDarkMode()` | Toggles `body.dark`, updates both chart border/grid colors, saves to `localStorage` |
| `handleAdd(e)` | POST → reload → render |
| `saveEdit()` | PUT → close modal → reload → render |
| `handleDelete(id)` | DELETE → reload → render |
| `exportCSV()` | Downloads currently filtered transactions as `.csv` |

### Key functions — categories & budgets
| Function | Description |
|---|---|
| `getCategoryList(type)` | Returns built-in + custom categories for `"income"` or `"expense"` |
| `loadCustomCategories()` | Reads `pf_custom_cats` from localStorage |
| `saveCustomCategories()` | Writes `customCategories` to `pf_custom_cats` |
| `openCategoriesModal()` | Renders and opens the Manage Categories modal |
| `addCustomCategory(type)` | Adds a new category, saves, refreshes dropdowns |
| `removeCustomCategory(type, name)` | Removes a custom category, saves, refreshes dropdowns |
| `loadBudgets()` | Reads `pf_budgets` from localStorage |
| `saveBudgets()` | Writes `budgets` to `pf_budgets` |
| `openBudgetsModal()` | Renders and opens the Monthly Budgets modal |
| `saveBudgetInputs()` | Reads modal inputs, updates `budgets`, saves, re-renders dashboard |

### Key functions — CSV/Excel import
| Function | Description |
|---|---|
| `scoreHeaderRow(row)` | Returns a keyword-density score for a row; narration/particulars=3pts, debit/credit/date/description=2pts, amount/balance=1pt |
| `extractMetadata(allRows, headerIdx)` | Scans rows 0–headerIdx for name (alphabetic cell), account number (digit pattern near "account" label), IBAN (PK… pattern), bank (known list) |
| `applyHeaderRow(idx)` | Sets `importHeaders` and `importRawRows` from `importAllRows[idx]` |
| `initImportRows(allRows, filename)` | Scores first 30 rows, picks best as header, runs metadata extraction, calls `renderColMapping` |
| `renderDetectBannerHTML()` | Returns HTML for the metadata info card + green "detected at row N" banner + row picker toggle |
| `renderHeaderPickerHTML()` | Returns HTML for the scrollable row-picker table (first 30 rows with radio buttons) |
| `selectHeaderRow(idx)` | User picked a different header row — calls `applyHeaderRow` + re-renders mapping section |
| `autoDetectCols(headers)` | Keyword-matches headers to return `{date, desc, debit, credit, amount}` column indices |
| `proceedToReview()` | Validates column picks, processes all rows (parse date/amount, skip balance rows, flag, categorize, dupe-check), builds `importReviewRows`, advances to Step 2 |
| `executeImport()` | POSTs selected rows to `/api/transactions/bulk`, then reloads and re-renders |

---

## Import pipeline (CSV/Excel)

```
File selected
  └─ .xlsx/.xls  → processExcelBuffer (SheetJS, cellDates:true, Date→ISO string)
  └─ .csv/.txt   → parseCSVText (custom parser, handles quoted fields with commas)
       │
       ▼
initImportRows(allRows, filename)
  ├─ scoreHeaderRow on first 30 rows → pick highest score as headerIdx
  ├─ extractMetadata(allRows, headerIdx) → importDetectedMeta
  └─ applyHeaderRow(headerIdx) → importHeaders, importRawRows

Step 1 UI (renderColMapping)
  ├─ Metadata info card (bank, name, account, IBAN)
  ├─ Header detection banner + "Wrong? Change it" picker
  ├─ CSV preview table (first 3 data rows)
  └─ Column mapping dropdowns (pre-filled via autoDetectCols)

User clicks Next → proceedToReview()
  ├─ Skip rows matching /opening balance|closing balance|brought forward/i
  ├─ Parse date (parseImportDate) and amount (parseImportAmt)
  ├─ Determine type from debit/credit columns or sign of amount
  ├─ isFlaggedDesc → status "flagged" (ATM, IBFT, transfer, service charge, etc.)
  ├─ isImportDupe → status "dupe" (same date + amount ±0.01 + description first 120 chars)
  └─ guessCategory → Pakistani keyword rules (LESCO, Daraz, PSO, Payoneer, etc.)

Step 2 UI (renderReviewTable)
  ├─ Per-row type/category override selects
  ├─ Status badges: ✓ ok / ⚠ Review / Duplicate
  └─ Summary bar: selected count, income, expense, flagged, dupes, skipped balance rows

Import → executeImport() → POST /api/transactions/bulk → reload → render
```

---

## Tab / view structure
```
header  (title · subtitle · 🌙 dark toggle · Export CSV button)
nav.tab-bar  (Dashboard | Transactions)
main
  #view-dashboard   — always shows current month, NOT affected by activeFilter
    .summary-grid         Income / Expenses / Net Balance (this month)
    .dash-bottom-grid
      Spending & Budgets card  (budget progress bars + ⚙ Set Budgets button)
      Recent Transactions      (last 5, all time)
    Monthly Trends card        (grouped bar chart, last 6 months)

  #view-transactions  — respects activeFilter + searchQuery
    .summary-grid         Income / Expenses / Net Balance (filtered)
    .card  Add Transaction form  +  [Import CSV] button in card header
             Category field has a ⚙ gear button → opens Manage Categories modal
    .filter-bar           Month dropdown (+ Custom Range date inputs) + Search input
    .bottom-grid
      Transactions table  (Edit + Delete buttons per row)
      Doughnut chart      (expenses by category, custom legend)

modal-backdrop  #editModal         (Edit Transaction — pre-filled, PUT on save)
modal-backdrop  #importModal       (2-step: Map Columns → Review & Import)
modal-backdrop  #categoriesModal   (Manage Categories — add/remove custom income & expense categories)
modal-backdrop  #budgetsModal      (Monthly Budgets — set Rs limit per expense category)
```

---

## Design decisions & constraints
- **Single-file frontend** — all HTML, CSS, and JS in `index.html`; no bundler, no framework
- **Dashboard always shows current month** — independent of the Transactions tab filter
- **Charts updated in-place** — `pieChartInstance` and `barChartInstance` are updated via `.data` mutation + `.update()`, never destroyed and recreated
- **Dark mode** — single `body.dark` class toggle; both chart instances update their border/grid colors manually in `toggleDarkMode()`
- **Custom date range** — when `activeFilter === "custom"`, `getFiltered()` uses `customDateFrom`/`customDateTo` instead of month matching; `exportCSV()` has an explicit `"custom"` branch for the filename
- **Budget display logic** — `renderDashboard()` shows budgeted categories first (sorted by % used descending), then fills remaining slots (up to 4 total) with top spenders that have no budget. Bar color: green <70%, orange 70–90%, red ≥90%, OVER badge >100%
- **Custom categories** — stored in `localStorage` under `pf_custom_cats`; `getCategoryList(type)` always returns built-in + custom so all dropdowns (add form, edit modal, import review) stay consistent. `handleEdit()` adds a deleted custom category back to the dropdown if an existing transaction still uses it
- **Import: column indices preserve blanks** — `importHeaders` keeps empty strings for blank columns so `row[colIdx]` always maps correctly; only `visIdx` (filtered) is used for dropdowns and preview
- **Import: best-match header detection** — picks the highest-scoring row across first 30 rows, not first-match; minimum useful score is ~2
- **Import: dupe detection** — date + amount (within ±0.01) + first 120 chars of description; dupes are unchecked by default but still visible in review
- **Bulk insert** — server uses `INSERT OR IGNORE` as a second dupe guard; client-side dupe detection is UX only
- **localStorage keys** — `pf_dark` (dark mode), `pf_custom_cats` (custom categories), `pf_budgets` (budget limits); all financial data is in SQLite

## Categories
Built-in categories (cannot be deleted). Users can add custom categories via ⚙ in the Add Transaction form.

| Income        | Expense       |
|---------------|---------------|
| Salary        | Food          |
| Freelance     | Transport     |
| Other Income  | Housing       |
|               | Entertainment |
|               | Health        |
|               | Shopping      |
|               | Other         |

---

## GitHub & Deployment

- **Repo:** `https://github.com/mustafanoman128/personal-finance`
- **Live demo:** `https://mustafanoman128.github.io/personal-finance/demo.html`

### demo.html
Functionally mirrors `index.html` but uses `localStorage` (key: `pf_demo_transactions`) instead of fetch/SQLite. All operations are synchronous — no `async`/`await`, no `fetch`. Has a purple banner linking to the repo. Hosted on GitHub Pages — no server needed.

`demo.html` is kept in full feature parity with `index.html`: it includes bank statement import (using localStorage instead of POST), PKR currency, custom date range, custom categories, and monthly budgets. When adding features to `index.html`, port them to `demo.html` replacing any fetch/async patterns with synchronous localStorage equivalents.

### Git workflow
```powershell
git add <files>
git commit -m "your message"
git push
```
GitHub Pages auto-deploys on push (~1 minute).

---

## Possible future extensions
- Spending trend analysis — compare this month vs. 3-month average per category, flag outliers
- Recurring / scheduled transactions
- Password protection
- Multi-month comparison view
