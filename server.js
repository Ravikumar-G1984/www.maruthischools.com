const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "25mb" }));
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, mode: "GitHub Frontend + Supabase Online DB" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
