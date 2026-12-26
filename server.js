require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);

const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "";
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY || "";
const SUPABASE_TABLE = process.env.SUPABASE_TABLE || "school_erp_store";
const SUPABASE_RECORD_ID = process.env.SUPABASE_RECORD_ID || "sri_maruthi_main";

const DATA_DIR = path.join(__dirname, "data");
const UPLOADS_DIR = path.join(__dirname, "uploads");
const LOCAL_STATE_FILE = path.join(DATA_DIR, "erp_state.json");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.use(cors());
app.use(express.json({ limit: "35mb" }));
app.use("/uploads", express.static(UPLOADS_DIR));
app.use(express.static(__dirname));

function getReadKey() {
  return SUPABASE_PUBLISHABLE_KEY || SUPABASE_SECRET_KEY;
}

function getWriteKey() {
  return SUPABASE_SECRET_KEY || SUPABASE_PUBLISHABLE_KEY;
}

function readLocalState() {
  try {
    if (fs.existsSync(LOCAL_STATE_FILE)) {
      return JSON.parse(fs.readFileSync(LOCAL_STATE_FILE, "utf8"));
    }
  } catch (err) {
    console.error("Local state read error:", err.message);
  }
  return null;
}

function writeLocalState(payload) {
  try {
    fs.writeFileSync(LOCAL_STATE_FILE, JSON.stringify(payload, null, 2), "utf8");
  } catch (err) {
    console.error("Local state write error:", err.message);
  }
}

async function fetchSupabaseState() {
  const apiKey = getReadKey();
  if (!SUPABASE_URL || !apiKey) return null;
  const endpoint = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(SUPABASE_TABLE)}?id=eq.${encodeURIComponent(SUPABASE_RECORD_ID)}&select=id,payload,updated_at`;
  const res = await fetch(endpoint, {
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`
    }
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Supabase GET failed (${res.status}): ${txt}`);
  }
  const rows = await res.json();
  if (Array.isArray(rows) && rows.length && rows[0].payload) {
    return typeof rows[0].payload === "string" ? JSON.parse(rows[0].payload) : rows[0].payload;
  }
  return null;
}

async function upsertSupabaseState(payload) {
  const apiKey = getWriteKey();
  if (!SUPABASE_URL || !apiKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env");
  }
  const endpoint = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(SUPABASE_TABLE)}?on_conflict=id`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal"
    },
    body: JSON.stringify({
      id: SUPABASE_RECORD_ID,
      payload,
      updated_at: new Date().toISOString()
    })
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Supabase UPSERT failed (${res.status}): ${txt}`);
  }
}

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    supabaseConfigured: Boolean(SUPABASE_URL && getReadKey()),
    hasSecretKey: Boolean(SUPABASE_SECRET_KEY),
    hasPublishableKey: Boolean(SUPABASE_PUBLISHABLE_KEY),
    table: SUPABASE_TABLE,
    recordId: SUPABASE_RECORD_ID
  });
});

app.get("/api/erp-state", async (req, res) => {
  try {
    const remoteState = await fetchSupabaseState();
    if (remoteState && typeof remoteState === "object") {
      writeLocalState(remoteState);
      return res.json(remoteState);
    }
  } catch (err) {
    console.warn("Falling back to local ERP state:", err.message);
  }
  const localState = readLocalState();
  return res.json(localState || {});
});

app.post("/api/erp-state", async (req, res) => {
  const payload = req.body;
  if (!payload || typeof payload !== "object") {
    return res.status(400).json({ ok: false, error: "Invalid ERP state payload" });
  }
  writeLocalState(payload);
  try {
    await upsertSupabaseState(payload);
    return res.json({ ok: true, syncedTo: "supabase+local" });
  } catch (err) {
    console.error("Supabase sync warning:", err.message);
    return res.status(202).json({
      ok: true,
      syncedTo: "local_only",
      warning: err.message
    });
  }
});

app.post("/api/upload-media", (req, res) => {
  try {
    const { fileName = "media", dataUrl = "" } = req.body || {};
    const match = String(dataUrl).match(/^data:([^;]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ ok: false, error: "Invalid base64 dataUrl" });
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], "base64");
    const ext = mime.includes("mp4") ? "mp4"
      : mime.includes("webm") ? "webm"
      : mime.includes("ogg") ? "ogg"
      : mime.includes("png") ? "png"
      : mime.includes("webp") ? "webp"
      : mime.includes("pdf") ? "pdf"
      : "jpg";
    const base = String(fileName).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32) || "media";
    const storedName = `${Date.now()}_${base}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, storedName), buffer);
    return res.json({ ok: true, url: `/uploads/${storedName}` });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.get("/", (req, res) => {
  const indexPath = path.join(__dirname, "index.html");
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  return res.json({ ok: true, service: "Sri Maruthi ERP Backend running" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
