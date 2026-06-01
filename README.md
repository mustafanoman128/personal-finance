# Personal Finance Tracker

A simple, clean, and fully functional personal finance web app that runs locally on your machine. Track your income and expenses, visualize spending by category, filter by month, and export your data to CSV — all stored in a local SQLite database.

---

## Live Demo

Try it instantly — no install needed:
**[Launch Demo](https://mustafanoman128.github.io/personal-finance/demo.html)**

> Data is saved privately in your own browser. Nothing is sent to any server.

---

## Features

- **Dashboard** — current-month overview with budget progress bars, recent transactions, and a monthly trends bar chart
- **Add, Edit & Delete Transactions** — log income or expenses with a category, date, and optional note
- **Summary Cards** — live totals for income, expenses, and net balance
- **Doughnut Chart** — visual breakdown of expenses by category with a custom legend
- **Month Filter** — scope all views to a specific month, view all time, or pick a custom date range
- **Custom Date Range** — filter by any arbitrary From / To date, not just monthly presets
- **Search** — real-time filter by category or note text, works alongside the month filter
- **Dark Mode** — full theme toggle, persisted across sessions
- **Mobile Responsive** — works on phones and tablets as well as desktop
- **CSV Export** — download your transactions as a `.csv` file, respecting the active filter
- **Bank Statement Import** — upload a CSV or Excel (.xlsx) file from any bank (UBL, HBL, MCB, Meezan, Bank Alfalah, and others); intelligent header-row detection across 30 rows; auto-detects columns, categories, and duplicates; 2-step review before committing
- **Custom Categories** — add your own income and expense categories via the ⚙ button in the Add Transaction form; persisted across sessions
- **Monthly Budgets** — set a spending limit per expense category; color-coded progress bars (green → orange → red) in the Dashboard show how close you are; OVER badge when a limit is exceeded
- **PKR Currency** — all amounts displayed in Pakistani Rupees (Rs) with thousands separators
- **SQLite Database** — data stored in a local `finance.db` file, not the browser

---

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | HTML, CSS, Vanilla JavaScript     |
| Charts   | Chart.js 4.4.0                    |
| Excel    | SheetJS xlsx 0.18.5               |
| Backend  | Node.js + Express                 |
| Database | SQLite (via better-sqlite3)       |

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher

---

## Getting Started

**1. Clone the repository**
```bash
git clone https://github.com/mustafanoman128/personal-finance.git
cd personal-finance
```

**2. Install dependencies**
```bash
npm install
```

**3. Start the server**
```bash
node server.js
```

**4. Open the app**

Go to **http://localhost:3000** in your browser.

> The `finance.db` file is created automatically on first run. Keep the terminal open while using the app.

---

## Project Structure

```
personal-finance/
├── index.html        # Frontend — UI, charts, and all client-side logic
├── demo.html         # Static demo version hosted on GitHub Pages (localStorage)
├── server.js         # Backend — Express server and SQLite API endpoints
├── package.json      # npm configuration and dependencies
├── PRD.md            # Product Requirements Document
└── .gitignore        # Excludes node_modules and finance.db
```

---

## API Endpoints

| Method | Endpoint                    | Description                          |
|--------|-----------------------------|--------------------------------------|
| GET    | `/api/transactions`         | Fetch all transactions               |
| POST   | `/api/transactions`         | Add a new transaction                |
| PUT    | `/api/transactions/:id`     | Update a transaction                 |
| DELETE | `/api/transactions/:id`     | Delete a transaction                 |
| POST   | `/api/transactions/bulk`    | Bulk insert (used by statement import) |

---

## Important Notes

- **`finance.db` is excluded from git** — it contains your personal financial data and should never be committed to a public repository.
- The app is designed for local use only. It is not deployed to the internet.
- Data does not sync across devices or browsers — it lives entirely on your machine.

---

## Future Improvements

- Spending trend analysis — flag categories where this month is significantly above your average
- Recurring / scheduled transactions
- Password protection
- Multi-month comparison view

---

## Built With

Designed, planned, and built using [Claude Code](https://claude.ai/code) — Anthropic's AI-powered development tool.
