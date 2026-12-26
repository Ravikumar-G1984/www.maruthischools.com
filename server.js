const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const STATE_FILE = path.join(DATA_DIR, "erp-state.json");

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.static(__dirname));

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

app.get("/api/erp-state", (req, res) => {
  try {
    if (!fs.existsSync(STATE_FILE)) {
      return res.json({});
    }
    const raw = fs.readFileSync(STATE_FILE, "utf8");
    return res.json(JSON.parse(raw || "{}"));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/erp-state", (req, res) => {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(req.body || {}, null, 2), "utf8");
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Sri Maruthi School ERP server running on http://localhost:${PORT}`);
});
