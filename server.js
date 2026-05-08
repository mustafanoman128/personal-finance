const express  = require("express");
const Database = require("better-sqlite3");
const path     = require("path");

const app = express();
const db  = new Database(path.join(__dirname, "finance.db"));

// Create table on first run
db.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id       TEXT PRIMARY KEY,
    date     TEXT NOT NULL,
    type     TEXT NOT NULL,
    category TEXT NOT NULL,
    amount   REAL NOT NULL,
    note     TEXT NOT NULL DEFAULT ''
  )
`);

app.use(express.json());
app.use(express.static(__dirname));

// GET all transactions — newest first
app.get("/api/transactions", (req, res) => {
  const rows = db.prepare(
    "SELECT * FROM transactions ORDER BY date DESC, rowid DESC"
  ).all();
  res.json(rows);
});

// POST new transaction
app.post("/api/transactions", (req, res) => {
  const { id, date, type, category, amount, note } = req.body;
  db.prepare(
    "INSERT INTO transactions (id, date, type, category, amount, note) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, date, type, category, amount, note || "");
  res.json({ ok: true });
});

// PUT update transaction
app.put("/api/transactions/:id", (req, res) => {
  const { date, type, category, amount, note } = req.body;
  db.prepare(
    "UPDATE transactions SET date=?, type=?, category=?, amount=?, note=? WHERE id=?"
  ).run(date, type, category, amount, note || "", req.params.id);
  res.json({ ok: true });
});

// DELETE transaction
app.delete("/api/transactions/:id", (req, res) => {
  db.prepare("DELETE FROM transactions WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Personal Finance app running at http://localhost:${PORT}`);
});
