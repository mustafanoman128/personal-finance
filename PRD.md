# Product Requirements Document
## Personal Finance Web App

**Version:** 2.1 (Final)
**Date:** 2026-05-08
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

## 7. Data Model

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

## 8. API Endpoints

| Method | Endpoint                  | Description                    |
|--------|---------------------------|--------------------------------|
| GET    | `/api/transactions`       | Return all rows, newest first  |
| POST   | `/api/transactions`       | Insert a new transaction       |
| PUT    | `/api/transactions/:id`   | Update an existing transaction |
| DELETE | `/api/transactions/:id`   | Delete by id                   |

---

## 9. Categories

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

## 10. UI Layout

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

## 11. Acceptance Criteria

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

## 12. Possible Future Extensions

- Budget limits per category with progress bar warnings
- Recurring / scheduled transactions
- Password protection
- Transaction tags / custom categories
- Data import from CSV
- Multi-month comparison view
