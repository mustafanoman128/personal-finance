# Personal Finance Tracker — Project Context

## What this project is
A full-stack browser-based personal finance tracker with a tab-based UI, served by a lightweight Node.js/Express backend. Data is persisted in a local SQLite database (`finance.db`). There is no authentication, no cloud sync, and no external services — everything runs locally on the user's machine.

## How to run
```
cd "C:\Personal Finance"
node server.js
```
Then open **http://localhost:3000** in the browser. The terminal must stay open while using the app. Press `Ctrl+C` to stop.

> Do NOT open `index.html` directly as a file (`file://`) — fetch calls to the API will fail. It must be served by the Node server.

## File structure
```
C:\Personal Finance\
├── index.html        # Full frontend (HTML + CSS + JS, single file)
├── demo.html         # Static demo version — localStorage instead of SQLite, for GitHub Pages
├── server.js         # Express backend + SQLite logic
├── finance.db        # SQLite database (auto-created on first run)
├── package.json      # npm config — "start" script = node server.js
├── package-lock.json # Lockfile, do not edit manually
├── node_modules/     # express, better-sqlite3
├── PRD.md            # Product requirements document (both phases)
├── README.md         # GitHub-facing documentation
└── CLAUDE.md         # This file
```

## Tech stack
| Layer    | Choice                                      |
|----------|---------------------------------------------|
| Frontend | Vanilla HTML + CSS + JavaScript (ES6+)      |
| Charts   | Chart.js 4.4.0 (CDN)                        |
| Backend  | Node.js v25 + Express v5                    |
| Database | SQLite via better-sqlite3                   |

## Database schema
Single table in `finance.db`:
```sql
CREATE TABLE IF NOT EXISTS transactions (
  id       TEXT PRIMARY KEY,
  date     TEXT NOT NULL,
  type     TEXT NOT NULL,
  category TEXT NOT NULL,
  amount   REAL NOT NULL,
  note     TEXT NOT NULL DEFAULT ''
)
```
- `id` is a client-generated uid (timestamp + random string)
- `date` is stored as ISO string `YYYY-MM-DD`
- `type` is either `"income"` or `"expense"`

## API endpoints
| Method | Endpoint                  | Description                    |
|--------|---------------------------|--------------------------------|
| GET    | `/api/transactions`       | Return all rows, newest first  |
| POST   | `/api/transactions`       | Insert a new transaction       |
| PUT    | `/api/transactions/:id`   | Update an existing transaction |
| DELETE | `/api/transactions/:id`   | Delete by id                   |

## Frontend architecture
All logic is in `index.html` inside a single `<script>` block.

### CSS approach
All colors are defined as **CSS custom properties** on `:root` (light mode) and overridden on `body.dark` (dark mode). No hardcoded color values exist outside these two blocks. This makes dark mode a clean toggle with no overrides scattered through the file.

### Global state
| Variable | Description |
|---|---|
| `transactions` | In-memory array, reloaded from API after every mutation |
| `activeFilter` | `"all"` or `"YYYY-MM"` — scopes the Transactions tab |
| `activeTab` | `"dashboard"` or `"transactions"` |
| `pieChartInstance` | Chart.js doughnut instance (updated in-place) |
| `barChartInstance` | Chart.js bar chart instance (updated in-place) |
| `editingId` | ID of the transaction currently being edited in the modal |
| `searchQuery` | Current search string — applied on top of `activeFilter` |

### Key functions
| Function | Description |
|---|---|
| `loadTransactions()` | async — fetches `/api/transactions`, populates `transactions` |
| `renderAll()` | Calls renderTable, renderSummary, renderChart, renderDashboard, renderTrends |
| `getFiltered()` | Returns `transactions` filtered by `activeFilter` then `searchQuery` |
| `renderFilter()` | Rebuilds month dropdown from unique months in data |
| `renderDashboard()` | Current-month summary cards, top categories, recent transactions |
| `renderTrends()` | Grouped bar chart — last 6 months income vs expenses |
| `renderSummary(list)` | Updates the 3 summary cards on the Transactions tab |
| `renderChart(list)` | Updates the doughnut chart and its custom legend |
| `switchTab(tab)` | Shows/hides views, toggles tab active state, shows/hides Export button |
| `toggleDarkMode()` | Toggles `body.dark`, updates both charts, saves to localStorage |
| `initTheme()` | Reads `pf_dark` from localStorage on page load |
| `handleAdd(e)` | POST → reload → render |
| `handleEdit(id)` | Opens modal pre-filled with transaction data |
| `saveEdit()` | PUT → close modal → reload → render |
| `handleDelete(id)` | DELETE → reload → render |
| `handleFilter()` | Updates `activeFilter`, re-renders |
| `handleSearch()` | Updates `searchQuery`, re-renders |
| `exportCSV()` | Downloads currently filtered transactions as `.csv` |

### Tab / view structure
```
header  (title · subtitle · 🌙 dark toggle · Export CSV button)
nav.tab-bar  (Dashboard | Transactions)
main
  #view-dashboard   (always shows current month — not affected by activeFilter)
    .summary-grid         Income / Expenses / Net Balance (this month)
    .dash-bottom-grid
      Top Spending Categories   (progress bars, top 4 expense categories)
      Recent Transactions       (last 5, all time)
    Monthly Trends card         (grouped bar chart, last 6 months)

  #view-transactions  (respects activeFilter + searchQuery)
    .summary-grid         Income / Expenses / Net Balance (filtered)
    Add Transaction form
    .filter-bar           Month dropdown + Search input
    .bottom-grid
      Transactions table  (Edit + Delete buttons per row)
      Doughnut chart      (expenses by category, with custom legend)

modal-backdrop  (Edit Transaction modal, shown on demand)
```

## Features — Phase 1 (complete)
1. **Add transactions** — amount, type (income/expense), category, date, optional note
2. **Summary cards** — Total Income, Total Expenses, Net Balance (color-coded)
3. **Doughnut chart** — expenses by category with custom legend and percentages
4. **Month filter** — defaults to current month; "All Time" option; auto-populates from data
5. **CSV export** — respects active filter; named `transactions_<Month>_<Year>.csv` or `transactions_all.csv`

## Features — Phase 2 (all complete)
| # | Feature | Status |
|---|---------|--------|
| 1 | Dashboard tab — current month overview, top categories, recent transactions | Done |
| 2 | Edit transactions — modal with pre-filled fields, PUT endpoint | Done |
| 3 | Search & text filter — real-time filter by note/category, works with month filter | Done |
| 4 | Dark mode — CSS variable system, toggle in header, persisted to localStorage | Done |
| 5 | Mobile responsiveness — CSS media queries, responsive at 768px and 480px | Done |
| 6 | Monthly trends bar chart — last 6 months income vs expenses on Dashboard | Done |

## Design decisions & constraints
- **Tab-based SPA** — Dashboard and Transactions are two views in one `index.html`, no page reloads
- **Dashboard always shows current month** — independent of the Transactions tab filter
- **CSS variable system** — all colors are variables; dark mode is a single class toggle on `body`
- **Dark mode persisted** — stored in `localStorage` under key `pf_dark`
- **No user accounts** — single-user local app, no login
- **No recurring transactions**, no budget alerts, no multi-currency
- **localStorage not used for data** — only used for UI preferences (dark mode)
- **Chart borders** — pie chart segment borders use `--bg-card` variable so they look correct in both light and dark mode
- **Bar chart colors** — income bars are green (`#68d391`), expense bars are red (`#fc8181`), fixed regardless of theme
- Month filter dropdown is **auto-populated** — no hardcoded months
- Export CSV button is **only visible on the Transactions tab**
- Edit modal closes when clicking the backdrop or Cancel; shows an alert if the PUT request fails
- **Responsive breakpoints** — `@media (max-width: 768px)`: grids collapse to 1 col, form reflows to 2 cols, filter bar wraps, header subtitle hidden; `@media (max-width: 480px)`: summary cards stack to 1 col, form fully single-col, modal grid collapses

## Categories
| Income        | Expense       |
|---------------|---------------|
| Salary        | Food          |
| Freelance     | Transport     |
| Other Income  | Housing       |
|               | Entertainment |
|               | Health        |
|               | Shopping      |
|               | Other         |

## GitHub & Deployment

- **GitHub username:** `mustafanoman128`
- **Target repo:** `https://github.com/mustafanoman128/personal-finance`
- **Live demo URL (once deployed):** `https://mustafanoman128.github.io/personal-finance/demo.html`

### demo.html
- Located at `C:\Personal Finance\demo.html`
- Functionally identical to `index.html` but uses `localStorage` instead of fetch/SQLite
- `STORAGE_KEY = "pf_demo_transactions"`
- All operations are synchronous (no async/await, no fetch calls)
- Has a purple demo banner at the top linking to the GitHub repo
- Designed to be hosted on GitHub Pages (static, no server needed)

### Deployment status
- [x] demo.html created
- [x] README.md updated with Live Demo section and Phase 2 features
- [x] Git installed (v2.54.0)
- [x] Repo pushed to GitHub — https://github.com/mustafanoman128/personal-finance
- [x] GitHub Pages enabled — live at https://mustafanoman128.github.io/personal-finance/demo.html

### Git workflow (already set up)
Git is installed (v2.54.0), repo is initialized, remote is set. To push future changes:
```powershell
cd "C:\Personal Finance"
git add <files>
git commit -m "your message"
git push
```
GitHub Pages auto-deploys on push — demo is live within ~1 minute.

---

## Possible future extensions
- Budget limits per category (with progress bar warnings)
- Recurring / scheduled transactions
- Password protection
- Multi-month comparison view
- Transaction tags / custom categories
- Data import from CSV
