# Product Requirements Document
## Personal Finance Web App

**Version:** 4.0 (Final)
**Date:** 2026-05-18
**Status:** Complete

---

## 1. Overview

A full-stack, browser-based personal finance tracker that lets a user log income and expenses, visualize spending, filter by month, search transactions, edit records, and export data — all stored in a local SQLite database served by a Node.js/Express backend. No login, no cloud sync, no installation beyond running `node server.js`.

---

## 2. Goals

- Make it fast and frictionless to log, edit, and review transactions
- Give a clear snapshot of financial health at a glance via a dedicated Dashboard
- Keep the interface clean, professional, and comfortable in both light and dark mode
- Require zero setup beyond `node server.js` — open the browser and it works

---

## 3. Non-Goals

- No user accounts or authentication
- No cloud sync or remote backend
- No multi-currency support
- No recurring/scheduled transactions
- No budget limits or alerts

---

## 4. Tech Stack

| Layer     | Choice                                  |
|-----------|-----------------------------------------|
| Markup    | HTML5                                   |
| Styling   | CSS3 with custom properties (variables) |
| Logic     | Vanilla JavaScript (ES6+)               |
| Charts    | Chart.js 4.4.0 (CDN)                    |
| Excel     | SheetJS xlsx 0.18.5 (CDN)              |
| Backend   | Node.js v25 + Express v5                |
| Database  | SQLite via better-sqlite3               |
| Files     | Single `index.html` + `server.js`       |

---

## 5. Features — Phase 1 (Complete)

### 5.1 Add Transaction
- Fields: Amount, Type (Income / Expense), Category, Date, Note (optional)
- Date defaults to today
- Category dropdown updates based on selected Type
- Submitting appends the transaction and updates all views instantly

### 5.2 Delete Transaction
- Delete button on each row in the transaction table
- Removes the record from SQLite and updates all views instantly

### 5.3 Summary Cards
- Three cards: Total Income (green), Total Expenses (red), Net Balance (blue/red)
- Respect the active month filter and search query
- Net Balance card turns red when negative

### 5.4 Doughnut Chart — Expenses by Category
- Shows expense breakdown for the active filter period
- Custom legend with category name, dollar amount, and percentage
- Shows "No expense data" message when empty
- Updates dynamically on any data or filter change

### 5.5 Month Filter
- Dropdown auto-populated from months present in data
- Defaults to current month; includes "All Time" option
- Scopes the transaction table, summary cards, and doughnut chart
- Badge shows count of visible transactions

### 5.6 CSV Export
- Button visible only on the Transactions tab
- Exports transactions currently visible (respects month filter and search)
- File named `transactions_<Month>_<Year>.csv` or `transactions_all.csv`
- Columns: Date, Type, Category, Note, Amount

---

## 6. Features — Phase 2 (Complete)

### 6.1 Dashboard Tab
- Default landing tab with tab bar navigation (Dashboard / Transactions)
- Summary cards always show **current month** data — independent of Transactions filter
- **Top Spending Categories** — top 4 expense categories with proportional progress bars and amounts
- **Recent Transactions** — last 5 transactions (all time) with type badge, category, note, amount, date
- **Monthly Trends Bar Chart** — see 6.6

### 6.2 Edit Transactions
- Edit button on each row in the transaction table
- Opens a modal pre-filled with the transaction's current values
- All fields editable: amount, type, category, date, note
- Type change updates the category dropdown dynamically
- Saves via PUT request to the backend; updates SQLite record
- Cancelling (button or backdrop click) discards all changes
- Shows an error alert if the PUT request fails

### 6.3 Search & Text Filter
- Search input in the filter bar on the Transactions tab
- Filters in real-time by category or note text (case-insensitive)
- Works simultaneously with the month filter (both filters apply)
- ✕ clear button appears inside the input when text is present
- Badge and table heading reflect the active search term
- Summary cards and doughnut chart update to reflect search-filtered results

### 6.4 Dark Mode
- 🌙 toggle button in the header; changes to ☀️ in dark mode
- Entire app switches theme — background, cards, inputs, table, modal, charts
- Built on a CSS custom property system: all colors are variables; dark mode overrides them with a single `body.dark` class
- Pie chart segment borders update to match the card background color
- Bar chart grid lines and tick labels update to match the theme
- Preference saved to `localStorage` key `pf_dark` — persists across sessions

### 6.5 Mobile Responsiveness
- Fully responsive layout using CSS media queries — no frameworks
- **768px and below (tablet):** two-column grids collapse to single column; add form reflows to 2 columns with note and button spanning full width; filter bar wraps with month select and search side-by-side; header subtitle hidden; modal goes full-width
- **480px and below (phone):** summary cards stack to 1 column; add form goes fully single-column; modal fields stack vertically
- Table scrolls horizontally on small screens via existing `overflow-x: auto`
- Charts (doughnut and bar) resize automatically via Chart.js `responsive: true`

### 6.6 Monthly Trends Bar Chart
- Grouped bar chart on the Dashboard, below Top Categories and Recent Transactions
- Covers the last 6 calendar months (oldest → newest, left → right)
- Two bars per month: **Income (green)** and **Expenses (red)**
- Y-axis formatted with `$` prefix
- Tooltips show exact amounts on hover
- Updates dynamically when transactions are added, edited, or deleted
- Grid lines and tick labels respond to dark mode toggle

---

## 7. Features — Phase 3 (Complete)

### 7.1 Bank Statement Import (CSV & Excel)
- Accepts `.csv`, `.txt`, `.xlsx`, `.xls` files
- **Intelligent header detection** — scores the first 30 rows by banking keyword density (narration, debit, credit, date, etc.) and picks the highest-scoring row; works for banks that embed metadata above the actual header (UBL, HBL, MCB, Meezan, Bank Alfalah, etc.)
- **Account metadata extraction** — parses rows above the header for account holder name, account number, IBAN (PK… pattern), and bank name; displayed in an info card so the user can confirm they uploaded the right file
- **Header row verification** — shows "Header detected at row N" banner with a "Wrong? Change it" link that opens a scrollable row-picker for manual override; re-runs column auto-detection on selection
- **Column mapping** — auto-detects Date, Description, Debit, Credit, and Amount columns by keyword matching; user can override via dropdowns; supports both Separate Debit/Credit mode and Single Amount mode
- **Opening/Closing Balance rows** — automatically skipped; count shown in the review summary bar
- **Step 2 review table** — shows all detected transactions with checkboxes, per-row Type and Category selects, and status badges (✓ OK / ⚠ Review / Duplicate)
- **Auto-categorization** — keyword rules for Pakistani merchants and services across all expense and income categories (e.g. LESCO → Housing, PSO → Transport, Payoneer → Freelance)
- **Flagged transactions** — ATM withdrawals, IBFT, CDM, RTGS, service charges, withholding tax, and other ambiguous transaction types are flagged for user review
- **Duplicate detection** — client-side check against existing transactions: same date + amount (±0.01) + first 120 chars of description; duplicates are unchecked by default but remain visible
- **Bulk import** — confirmed rows are sent in a single POST to `/api/transactions/bulk`; server uses `INSERT OR IGNORE` as a second duplicate guard

---

## 7. Features — Phase 4 (Complete)

### 7.1 PKR Currency
- All amounts formatted as `Rs` with thousands separators (e.g. `Rs 12,500.00`)
- Single `fmt()` function is the sole formatting point — charts, cards, tables, and legends all call it
- Applied identically in both `index.html` and `demo.html`

### 7.2 Custom Date Range Filter
- "Custom Range…" option added to the month filter dropdown
- Selecting it reveals From / To date inputs inline in the filter bar
- `getFiltered()` applies the date range instead of month matching when `activeFilter === "custom"`
- Works simultaneously with the search filter
- CSV export filename handles the `"custom"` filter case
- Responsive: date inputs stack neatly on mobile

### 7.3 Custom Categories
- ⚙ gear button next to the Category `<select>` in the Add Transaction form opens a Manage Categories modal
- Modal lists built-in categories (read-only) and custom categories (with × remove button) for both income and expense
- User types a name and clicks + Add; duplicate names (case-insensitive) are rejected
- Custom categories appear in all dropdowns: Add form, Edit modal, Import review table
- If a custom category is deleted but an existing transaction still uses it, the Edit modal adds it back dynamically to prevent silent data loss
- Persisted in `localStorage` under `pf_custom_cats`

### 7.4 Monthly Budget Limits
- ⚙ Set Budgets button in the "Spending & Budgets" Dashboard card header opens a budget modal
- Modal lists all expense categories (built-in + custom) with a Rs input field each; leave blank to remove a limit
- Dashboard section renamed from "Top Spending Categories" to "Spending & Budgets"
- Budgeted categories appear first, sorted by % of budget used (most at-risk at top); unbudgeted top spenders fill remaining slots up to 4 items
- Progress bar color: green (<70%), orange (70–90%), red (≥90%); OVER badge when spending exceeds limit
- Sub-line shows `Rs spent of Rs budget` for each budgeted category
- Budgets persisted in `localStorage` under `pf_budgets`

### 7.5 demo.html Full Feature Parity
- `demo.html` updated to match all features in `index.html`: bank statement import, PKR currency, custom date range, custom categories, and monthly budgets
- All fetch/async patterns replaced with synchronous localStorage equivalents
- `executeImport()` uses localStorage instead of POST to `/api/transactions/bulk`

---

## 8. Data Model

```json
{
  "id":       "uid (timestamp + random)",
  "date":     "YYYY-MM-DD",
  "type":     "income | expense",
  "category": "string",
  "amount":   0.00,
  "note":     "string (optional)"
}
```

---

## 9. API Endpoints

| Method | Endpoint                    | Description                                       |
|--------|-----------------------------|---------------------------------------------------|
| GET    | `/api/transactions`         | Return all rows, newest first                     |
| POST   | `/api/transactions`         | Insert a new transaction                          |
| PUT    | `/api/transactions/:id`     | Update an existing transaction                    |
| DELETE | `/api/transactions/:id`     | Delete by id                                      |
| POST   | `/api/transactions/bulk`    | Bulk insert array; INSERT OR IGNORE for dupe guard|

---

## 10. Categories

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

## 11. UI Layout

```
┌─────────────────────────────────────────────────────────┐
│  Personal Finance Tracker   [subtitle]  [🌙]  [Export]  │
├─────────────────────────────────────────────────────────┤
│  [Dashboard Tab]  [Transactions Tab]                    │
├─────────────────────────────────────────────────────────┤
│  DASHBOARD VIEW:                                        │
│  [Income Card]  [Expenses Card]  [Net Balance Card]     │
│  ┌──────────────────────┬───────────────────────┐      │
│  │ Top Categories       │ Recent Transactions   │      │
│  │ (progress bars)      │ (last 5)              │      │
│  └──────────────────────┴───────────────────────┘      │
│  [Monthly Trends Bar Chart — last 6 months]             │
├─────────────────────────────────────────────────────────┤
│  TRANSACTIONS VIEW:                                     │
│  [Income Card]  [Expenses Card]  [Net Balance Card]     │
│  [Add Transaction Form                           [Add]] │
│  [Month Filter ▼]  [Search_______________] [count badge]│
│  ┌──────────────────────────┬──────────────────┐       │
│  │ Transactions Table       │ Doughnut Chart   │       │
│  │ (Edit + Delete per row)  │ + Legend         │       │
│  └──────────────────────────┴──────────────────┘       │
└─────────────────────────────────────────────────────────┘
```

---

## 12. Acceptance Criteria

### Phase 1
- [x] Add an income or expense transaction and see it appear immediately
- [x] Summary cards update instantly on add or delete
- [x] Doughnut chart updates instantly on add, delete, or filter change
- [x] Month filter correctly scopes all views to the selected month
- [x] "All Time" filter shows all transactions
- [x] Deleting a transaction removes it from table, summary, and chart
- [x] CSV export downloads correct transactions with correct headers
- [x] Data persists after closing and reopening the browser

### Phase 2
- [x] Dashboard is the default tab on load
- [x] Dashboard summary cards always reflect current month regardless of Transactions filter
- [x] Top categories show correct proportional progress bars
- [x] Recent Transactions shows the 5 most recent across all time
- [x] Edit button opens a pre-filled modal; saving updates the record in SQLite
- [x] Edit modal closes on Cancel or backdrop click without saving
- [x] Search filters by note and category in real-time
- [x] Search and month filter apply simultaneously
- [x] Dark mode toggles all UI elements including both charts
- [x] Dark mode preference persists after page reload
- [x] Monthly trends bar chart shows last 6 months of income vs expenses
- [x] Bar chart updates when transactions are added, edited, or deleted
- [x] Both charts update correctly when dark mode is toggled
- [x] Layout is usable on phones (480px) and tablets (768px)
- [x] Charts resize correctly on all screen sizes

---

### Phase 3
- [x] CSV and Excel (.xlsx) files upload and parse correctly
- [x] Header row is auto-detected for statements with metadata rows above headers (UBL, HBL confirmed)
- [x] Metadata info card shows detected name, bank, account number, and IBAN
- [x] User can override the detected header row via the row picker
- [x] Column mapping dropdowns are pre-filled correctly for Date, Description, Debit, Credit
- [x] Opening Balance and Closing Balance rows are skipped; count shown in review
- [x] Review step shows correct date, description, amount, inferred type, and guessed category
- [x] Flagged rows (ATM, IBFT, service charges, etc.) show ⚠ Review badge
- [x] Duplicate rows are unchecked by default and show Duplicate badge
- [x] User can change type and category per row before importing
- [x] Import button reflects selected count and is disabled when none selected
- [x] Bulk import persists to SQLite; duplicate rows are silently ignored server-side
- [x] All views update immediately after import completes

### Phase 4
- [x] All amounts display as `Rs` with thousands separators across cards, charts, tables, and export
- [x] "Custom Range…" option in month filter reveals From/To date inputs
- [x] Custom date range filters all views and works simultaneously with search
- [x] CSV export produces a valid filename when custom range is active
- [x] ⚙ gear button in the Add Transaction form opens the Manage Categories modal
- [x] User can add a custom income or expense category; duplicate names are rejected
- [x] User can remove a custom category; existing transactions using that category are not corrupted
- [x] Custom categories appear in Add form, Edit modal, and Import review table
- [x] ⚙ Set Budgets button on the Dashboard opens the Monthly Budgets modal
- [x] User can set or clear a Rs limit for any expense category
- [x] Dashboard shows budgeted categories first, sorted by % used descending
- [x] Progress bar changes color at 70% (orange) and 90% (red); OVER badge appears above 100%
- [x] Budget and category data persist across page reloads
- [x] demo.html includes all Phase 1–4 features using localStorage

---

## 14. Possible Future Extensions

- Spending trend analysis — compare this month vs. 3-month average per category, flag outliers
- Recurring / scheduled transactions
- Password protection
- Multi-month comparison view
