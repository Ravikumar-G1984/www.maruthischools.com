const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'school_database.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

if (!fs.existsSync(PUBLIC_DIR)) fs.mkdirSync(PUBLIC_DIR, { recursive: true });
app.use(express.static(PUBLIC_DIR));

function readDatabase() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initialData = { updatedAt: new Date().toISOString(), payload: null };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf8');
      return initialData;
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    return { updatedAt: new Date().toISOString(), payload: null };
  }
}

function writeDatabase(payload) {
  const record = { updatedAt: new Date().toISOString(), payload };
  fs.writeFileSync(DATA_FILE, JSON.stringify(record, null, 2), 'utf8');
  return record;
}

app.get('/api/sync', (req, res) => {
  const db = readDatabase();
  res.json({ status: 'ok', updatedAt: db.updatedAt, payload: db.payload });
});

app.post('/api/sync', (req, res) => {
  try {
    const incoming = req.body && req.body.payload ? req.body.payload : req.body;
    if (!incoming || typeof incoming !== 'object') {
      return res.status(400).json({ status: 'error', message: 'Invalid payload' });
    }
    const saved = writeDatabase(incoming);
    res.json({ status: 'ok', updatedAt: saved.updatedAt });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

app.get('*', (req, res) => {
  const idxPath = path.join(PUBLIC_DIR, 'index.html');
  if (fs.existsSync(idxPath)) return res.sendFile(idxPath);
  res.status(404).send('Place index.html inside the public/ folder.');
});

app.listen(PORT, () => {
  console.log(`Sri Maruthi School Server running on port ${PORT}`);
});
