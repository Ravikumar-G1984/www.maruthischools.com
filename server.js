const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const UPLOADS_DIR = path.join(__dirname, "uploads");
const STATE_FILE = path.join(DATA_DIR, "erp-state.json");
const BACKUP_FILE = path.join(DATA_DIR, "erp-state.backup.json");

app.use(cors());
app.use(express.json({ limit: "60mb" }));
app.use("/uploads", express.static(UPLOADS_DIR));
app.use(express.static(__dirname));

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get("/api/erp-state", (req, res) => {
  try {
    if (!fs.existsSync(STATE_FILE)) {
      return res.json({});
    }
    const raw = fs.readFileSync(STATE_FILE, "utf8");
    return res.json(JSON.parse(raw || "{}"));
  } catch (err) {
    if (fs.existsSync(BACKUP_FILE)) {
      try {
        const rawBak = fs.readFileSync(BACKUP_FILE, "utf8");
        return res.json(JSON.parse(rawBak || "{}"));
      } catch (_) {}
    }
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/erp-state", (req, res) => {
  try {
    const payload = req.body && typeof req.body === "object" ? req.body : {};
    if (fs.existsSync(STATE_FILE)) {
      try { fs.copyFileSync(STATE_FILE, BACKUP_FILE); } catch (_) {}
    }
    const tmpFile = STATE_FILE + ".tmp";
    fs.writeFileSync(tmpFile, JSON.stringify(payload, null, 2), "utf8");
    fs.renameSync(tmpFile, STATE_FILE);
    return res.json({ ok: true, updatedAt: new Date().toISOString() });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/upload-media", (req, res) => {
  try {
    const { fileName, dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ error: "Missing dataUrl" });
    }
    const m = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!m) {
      return res.status(400).json({ error: "Invalid base64 dataUrl" });
    }
    const mime = m[1].toLowerCase();
    const buf = Buffer.from(m[2], "base64");
    const ext = mime.includes("mp4") ? "mp4"
      : mime.includes("webm") ? "webm"
      : mime.includes("ogg") ? "ogg"
      : mime.includes("mov") ? "mov"
      : mime.includes("png") ? "png"
      : mime.includes("webp") ? "webp"
      : mime.includes("pdf") ? "pdf"
      : "jpg";
    const safeBase = String(fileName || "media")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .replace(/_+/g, "_")
      .slice(0, 32) || "media";
    const outName = `${Date.now()}_${safeBase}.${ext}`;
    const outPath = path.join(UPLOADS_DIR, outName);
    fs.writeFileSync(outPath, buf);
    return res.json({ ok: true, url: `/uploads/${outName}` });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Sri Maruthi School ERP server running on http://localhost:${PORT}`);
});
