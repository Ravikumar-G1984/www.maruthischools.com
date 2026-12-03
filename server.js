const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'school_database.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

const SUPABASE_URL = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';
const SUPABASE_TABLE = 'school_data';
const RECORD_ID = 'maruthi_erp_main';

let supabase = null;
if (SUPABASE_URL.startsWith('https://') && SUPABASE_KEY !== 'YOUR_SUPABASE_ANON_KEY') {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
}

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

if (!fs.existsSync(PUBLIC_DIR)) fs.mkdirSync(PUBLIC_DIR, { recursive: true });
app.use(express.static(PUBLIC_DIR));

function isValidPayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  return Object.keys(data).length > 0;
}

function readLocalFallback() {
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

function writeLocalFallback(payload, updatedAt = new Date().toISOString()) {
  const record = { updatedAt, payload };
  fs.writeFileSync(DATA_FILE, JSON.stringify(record, null, 2), 'utf8');
  return record;
}

app.get('/api/sync', async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from(SUPABASE_TABLE)
        .select('payload, updated_at')
        .eq('id', RECORD_ID)
        .maybeSingle();

      if (!error && data && isValidPayload(data.payload)) {
        writeLocalFallback(data.payload, data.updated_at);
        return res.json({ status: 'ok', ok: true, source: 'supabase', updatedAt: data.updated_at, payload: data.payload });
      }
    }
    const db = readLocalFallback();
    return res.json({ status: 'ok', ok: true, source: 'local', updatedAt: db.updatedAt, payload: db.payload });
  } catch (err) {
    return res.status(500).json({ status: 'error', ok: false, message: err.message });
  }
});

app.post('/api/sync', async (req, res) => {
  try {
    const incoming = req.body && Object.prototype.hasOwnProperty.call(req.body, 'payload') ? req.body.payload : req.body;
    if (!isValidPayload(incoming)) {
      return res.status(400).json({ status: 'error', ok: false, message: 'Invalid payload' });
    }

    let existingPayload = {};
    if (supabase) {
      const { data: existingRow } = await supabase
        .from(SUPABASE_TABLE)
        .select('payload')
        .eq('id', RECORD_ID)
        .maybeSingle();
      if (existingRow && isValidPayload(existingRow.payload)) existingPayload = existingRow.payload;
    } else {
      const local = readLocalFallback();
      if (isValidPayload(local.payload)) existingPayload = local.payload;
    }

    const mergedPayload = { ...existingPayload, ...incoming };
    const now = new Date().toISOString();

    if (supabase) {
      const { error } = await supabase
        .from(SUPABASE_TABLE)
        .upsert({ id: RECORD_ID, payload: mergedPayload, updated_at: now }, { onConflict: 'id' });
      if (error) return res.status(500).json({ status: 'error', ok: false, message: error.message });
    }

    const saved = writeLocalFallback(mergedPayload, now);
    return res.json({ status: 'ok', ok: true, source: supabase ? 'supabase' : 'local', updatedAt: saved.updatedAt, payload: mergedPayload });
  } catch (err) {
    return res.status(500).json({ status: 'error', ok: false, message: err.message });
  }
});

app.get('/health', (req, res) => {
  res.json({ ok: true, status: 'running', supabaseConnected: Boolean(supabase) });
});

app.get('*', (req, res) => {
  const idxPath = path.join(PUBLIC_DIR, 'index.html');
  if (fs.existsSync(idxPath)) return res.sendFile(idxPath);
  res.status(404).send('Place index.html inside public/');
});

app.listen(PORT, () => {
  console.log(`Sri Maruthi School ERP Server running on port ${PORT}`);
});
