const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, "data");
const UPLOAD_DIR = path.join(__dirname, "uploads");
const STATE_FILE = path.join(DATA_DIR, "erp-state.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(express.json({ limit: "60mb" }));
app.use(express.static(__dirname));
app.use("/uploads", express.static(UPLOAD_DIR));

app.get("/api/erp-state", (req, res) => {
  try {
    if (!fs.existsSync(STATE_FILE)) {
      return res.json({});
    }
    const raw = fs.readFileSync(STATE_FILE, "utf8");
    return res.json(JSON.parse(raw || "{}"));
  } catch (err) {
    console.error("Error reading erp-state.json:", err);
    return res.status(500).json({ error: "Failed to read state" });
  }
});

app.post("/api/erp-state", (req, res) => {
  try {
    const body = req.body || {};
    fs.writeFileSync(STATE_FILE, JSON.stringify(body, null, 2), "utf8");
    return res.json({ ok: true, savedAt: new Date().toISOString() });
  } catch (err) {
    console.error("Error saving erp-state.json:", err);
    return res.status(500).json({ error: "Failed to save state" });
  }
});

app.post("/api/upload-media", (req, res) => {
  try {
    const { fileName, dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) {
      return res.status(400).json({ error: "Invalid dataUrl" });
    }
    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: "Malformed base64 dataUrl" });
    }
    const mime = match[1];
    const base64Data = match[2];
    let ext = "bin";
    if (mime.includes("jpeg") || mime.includes("jpg")) ext = "jpg";
    else if (mime.includes("png")) ext = "png";
    else if (mime.includes("webp")) ext = "webp";
    else if (mime.includes("gif")) ext = "gif";
    else if (mime.includes("mp4")) ext = "mp4";
    else if (mime.includes("webm")) ext = "webm";
    else if (mime.includes("ogg")) ext = "ogg";
    else if (mime.includes("quicktime") || mime.includes("mov")) ext = "mov";
    else if (mime.includes("pdf")) ext = "pdf";

    const safeBase = String(fileName || "media")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .replace(/_+/g, "_")
      .slice(0, 32) || "media";
    const storedName = `${Date.now()}_${safeBase}.${ext}`;
    const fullPath = path.join(UPLOAD_DIR, storedName);
    fs.writeFileSync(fullPath, Buffer.from(base64Data, "base64"));

    return res.json({
      ok: true,
      url: `/uploads/${storedName}`,
      fileName: storedName
    });
  } catch (err) {
    console.error("Error uploading media:", err);
    return res.status(500).json({ error: "Media upload failed" });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Sri Maruthi School ERP server running at http://localhost:${PORT}`);
});
