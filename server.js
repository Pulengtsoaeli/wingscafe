const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const app = express();
app.use(express.json());
app.use(cors());

const DB_FILE = path.join(__dirname, 'db.json');
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ products: [], transactions: [] }, null, 2));
}

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}
function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/products', (req, res) => {
  const db = readDB();
  res.json(db.products || []);
});

app.post('/api/products', (req, res) => {
  const db = readDB();
  const product = { id: Date.now(), ...req.body };
  db.products.push(product);
  writeDB(db);
  res.json(product);
});

app.put('/api/products/:id', (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id);
  const idx = db.products.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.products[idx] = { ...db.products[idx], ...req.body };
  writeDB(db);
  res.json(db.products[idx]);
});

app.delete('/api/products/:id', (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id);
  db.products = db.products.filter(p => p.id !== id);
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/summary', (req, res) => {
  const db = readDB();
  const totalProducts = (db.products || []).length;
  const totalTransactions = (db.transactions || []).length;
  const totalSales = (db.transactions || []).reduce((s, t) => s + (t.amount || 0), 0);
  res.json({ totalProducts, totalTransactions, totalSales });
});

app.get('/api/lowStock', (req, res) => {
  const db = readDB();
  const low = (db.products || []).filter(p => p.quantity <= (p.reorder || 5));
  res.json(low);
});

// port fallback logic
const DEFAULT_PORT = 5000;
function start(port) {
  const server = app.listen(port, () => {
    console.log(`✅ Backend running: http://localhost:${port}`);
  });
  server.on('error', err => {
    if (err.code === 'EADDRINUSE') {
      console.log(`⚠️ Port ${port} in use — trying ${port+1}...`);
      start(port+1);
    } else {
      console.error(err);
    }
  });
}
start(DEFAULT_PORT);
