# Personal Finance Tracker

A simple, clean, and fully functional personal finance web app that runs locally on your machine. Track your income and expenses, visualize spending by category, filter by month, and export your data to CSV — all stored in a local SQLite database.

---

## Live Demo

Try it instantly — no install needed:
**[Launch Demo](https://mustafanoman128.github.io/personal-finance/demo.html)**

> Data is saved privately in your own browser. Nothing is sent to any server.

---

## Features

- **Dashboard** — current-month overview with top spending categories, recent transactions, and a monthly trends bar chart
- **Add, Edit & Delete Transactions** — log income or expenses with a category, date, and optional note
- **Summary Cards** — live totals for income, expenses, and net balance
- **Doughnut Chart** — visual breakdown of expenses by category with a custom legend
- **Month Filter** — scope all views to a specific month or view all time
- **Search** — real-time filter by category or note text, works alongside the month filter
- **Dark Mode** — full theme toggle, persisted across sessions
- **Mobile Responsive** — works on phones and tablets as well as desktop
- **CSV Export** — download your transactions as a `.csv` file, respecting the active filter
- **SQLite Database** — data stored in a local `finance.db` file, not the browser

---

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | HTML, CSS, Vanilla JavaScript     |
| Charts   | Chart.js 4.4.0                    |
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

| Method | Endpoint                | Description              |
|--------|-------------------------|--------------------------|
| GET    | `/api/transactions`     | Fetch all transactions   |
| POST   | `/api/transactions`     | Add a new transaction    |
| PUT    | `/api/transactions/:id` | Update a transaction     |
| DELETE | `/api/transactions/:id` | Delete a transaction     |

---

## Important Notes

- **`finance.db` is excluded from git** — it contains your personal financial data and should never be committed to a public repository.
- The app is designed for local use only. It is not deployed to the internet.
- Data does not sync across devices or browsers — it lives entirely on your machine.

---

## Future Improvements

- Budget limits per category with progress bar warnings
- Recurring / scheduled transactions
- Password protection
- Multi-month comparison view
- Transaction tags / custom categories
- Data import from CSV

---

## Built With

Designed, planned, and built using [Claude Code](https://claude.ai/code) — Anthropic's AI-powered development tool.
