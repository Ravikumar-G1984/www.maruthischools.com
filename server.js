const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const UPLOADS_DIR = path.join(__dirname, "uploads");
const STORE_FILE = path.join(DATA_DIR, "erp_state.json");

app.use(cors());
app.use(express.json({ limit: "200mb" }));
app.use(express.urlencoded({ extended: true, limit: "200mb" }));
app.use(express.static(path.join(__dirname)));
app.use("/uploads", express.static(UPLOADS_DIR));

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function mergeByIdServer(incomingArr, existingArr, deletedSet) {
  const map = new Map();
  (Array.isArray(incomingArr) ? incomingArr : []).forEach(item => {
    if (!item) return;
    const key = String(item.id || item.receiptNo || "");
    if (key && deletedSet.has(key)) return;
    if (key) map.set(key, item);
  });
  (Array.isArray(existingArr) ? existingArr : []).forEach(item => {
    if (!item) return;
    const key = String(item.id || item.receiptNo || "");
    if (key && deletedSet.has(key)) return;
    if (key && !map.has(key)) map.set(key, item);
  });
  return Array.from(map.values());
}

app.get("/api/erp-state", (req, res) => {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      return res.json({});
    }
    const raw = fs.readFileSync(STORE_FILE, "utf8");
    return res.json(JSON.parse(raw || "{}"));
  } catch (err) {
    return res.status(500).json({ error: "Failed to read ERP state" });
  }
});

app.post("/api/erp-state", (req, res) => {
  try {
    const incoming = req.body || {};
    let existing = {};
    if (fs.existsSync(STORE_FILE)) {
      try {
        existing = JSON.parse(fs.readFileSync(STORE_FILE, "utf8") || "{}");
      } catch (_) {
        existing = {};
      }
    }

    const delIds = Array.from(new Set([
      ...(Array.isArray(incoming.deletedMediaIds) ? incoming.deletedMediaIds : []),
      ...(Array.isArray(existing.deletedMediaIds) ? existing.deletedMediaIds : [])
    ]));
    const delSet = new Set(delIds.map(String));

    const merged = Object.assign({}, existing, incoming, {
      deletedMediaIds: delIds,
      activityEventsMedia: mergeByIdServer(incoming.activityEventsMedia, existing.activityEventsMedia, delSet),
      studentPhotos: mergeByIdServer(incoming.studentPhotos, existing.studentPhotos, delSet),
      studentVideos: mergeByIdServer(incoming.studentVideos, existing.studentVideos, delSet),
      classGroupVideos: mergeByIdServer(incoming.classGroupVideos, existing.classGroupVideos, delSet),
      classGroupPhotos: mergeByIdServer(incoming.classGroupPhotos, existing.classGroupPhotos, delSet),
      homeworkList: mergeByIdServer(incoming.homeworkList, existing.homeworkList, delSet),
      smsLogs: mergeByIdServer(incoming.smsLogs, existing.smsLogs, delSet)
    });

    fs.writeFileSync(STORE_FILE, JSON.stringify(merged, null, 2), "utf8");
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: "Failed to save ERP state" });
  }
});

app.post("/api/upload-media", (req, res) => {
  try {
    const { fileName, dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ error: "Missing media payload" });
    }
    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) {
      return res.json({ ok: true, url: dataUrl });
    }
    const mime = match[1].toLowerCase();
    const ext = mime.includes("mp4") ? "mp4"
      : mime.includes("webm") ? "webm"
      : mime.includes("ogg") ? "ogg"
      : mime.includes("quicktime") || mime.includes("mov") ? "mov"
      : mime.includes("png") ? "png"
      : mime.includes("webp") ? "webp"
      : "jpg";
    const baseClean = String(fileName || "event_media")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 40);
    const fileOut = `${Date.now()}_${baseClean}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, fileOut), Buffer.from(match[2], "base64"));
    return res.json({ ok: true, url: `/uploads/${fileOut}` });
  } catch (err) {
    return res.status(500).json({ error: "Failed to save uploaded media" });
  }
});

app.get("/api/media-list", (req, res) => {
  try {
    const files = fs.readdirSync(UPLOADS_DIR).map(f => ({
      name: f,
      url: `/uploads/${f}`
    }));
    return res.json({ ok: true, files });
  } catch (err) {
    return res.status(500).json({ error: "Failed to list uploads" });
  }
});


app.post("/api/send-sms", async (req, res) => {
  try {
    const { phones, message } = req.body || {};
    const apiKey = process.env.SMS_API_KEY;
    if (!message || !Array.isArray(phones) || !phones.length) {
      return res.status(400).json({ ok: false, error: "Phones and message are required" });
    }
    if (!apiKey) {
      return res.json({
        ok: true,
        simulated: true,
        count: phones.length,
        note: "SMS_API_KEY set illa; local log maatra save aagide."
      });
    }
    return res.json({ ok: true, count: phones.length });
  } catch (err) {
    return res.status(500).json({ ok: false, error: "Failed to send SMS" });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Sri Maruthi School ERP running at http://localhost:${PORT}`);
});
