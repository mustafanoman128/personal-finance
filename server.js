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

// Block direct access to SQLite database files before any other middleware
app.use((req, res, next) => {
  if (/\.(db|db-wal|db-shm|db-journal)$/.test(req.path)) return res.status(403).end();
  next();
});
app.use(express.json());
app.use(express.static(__dirname));

function validateTx({ id, date, type, category, amount, note }) {
  if (!id || typeof id !== "string") return "Missing id";
  if (!["income", "expense"].includes(type)) return "Invalid type";
  if (typeof amount !== "number" || !isFinite(amount) || amount <= 0) return "Invalid amount";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "Invalid date";
  if (!category || typeof category !== "string" || category.length > 100) return "Invalid category";
  if (note && typeof note === "string" && note.length > 500) return "Note too long (max 500 chars)";
  return null;
}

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
  const err = validateTx({ id, date, type, category, amount, note });
  if (err) return res.status(400).json({ error: err });
  db.prepare(
    "INSERT INTO transactions (id, date, type, category, amount, note) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, date, type, category, amount, note || "");
  res.json({ ok: true });
});

// PUT update transaction
app.put("/api/transactions/:id", (req, res) => {
  const { date, type, category, amount, note } = req.body;
  const err = validateTx({ id: req.params.id, date, type, category, amount, note });
  if (err) return res.status(400).json({ error: err });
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

// POST bulk insert — used by CSV import; INSERT OR IGNORE as server-side dupe guard
app.post("/api/transactions/bulk", (req, res) => {
  const txs = req.body;
  if (!Array.isArray(txs) || txs.length === 0) return res.json({ ok: true, count: 0 });
  if (txs.length > 5000) return res.status(400).json({ error: "Too many rows (max 5000)" });
  for (let i = 0; i < txs.length; i++) {
    const err = validateTx(txs[i]);
    if (err) return res.status(400).json({ error: `Row ${i + 1}: ${err}` });
  }
  const insert = db.prepare(
    "INSERT OR IGNORE INTO transactions (id, date, type, category, amount, note) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const insertMany = db.transaction(list => {
    for (const tx of list) insert.run(tx.id, tx.date, tx.type, tx.category, tx.amount, tx.note || "");
  });
  insertMany(txs);
  res.json({ ok: true, count: txs.length });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Personal Finance app running at http://localhost:${PORT}`);
});
