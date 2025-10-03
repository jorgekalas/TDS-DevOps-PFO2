const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- Fake DB (in-memory) ---
const PRODUCTS = [
  { id: 1, name: "Mate Imperial", price: 25000, stock: 12 },
  { id: 2, name: "Mate Camionero", price: 18000, stock: 20 },
  { id: 3, name: "Bombilla Acero", price: 6000, stock: 40 },
  { id: 4, name: "Yerbera", price: 8000, stock: 15 }
];

// --- API ---
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.get("/api/products", (req, res) => {
  res.json(PRODUCTS);
});

app.get("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = PRODUCTS.find(p => p.id === id);
  if (!item) return res.status(404).json({ error: "Not found" });
  res.json(item);
});

app.post("/api/checkout", (req, res) => {
  const { items } = req.body || {};
  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: "No items" });
  }
  // Simula un total
  const total = items.reduce((acc, it) => {
    const p = PRODUCTS.find(x => x.id === it.id);
    return acc + (p ? p.price * (it.qty || 1) : 0);
  }, 0);
  res.json({ ok: true, total });
});

// --- Static front (auto-detect index.html) ---
function resolveFrontendDir() {
  const candidates = [
    process.env.FRONTEND_DIR, // permite forzar por env
    "public",
    "frontend",
    "dist",
    "." // raíz del proyecto
  ].filter(Boolean);

  for (const dir of candidates) {
    const full = path.join(__dirname, dir);
    const indexHtml = path.join(full, "index.html");
    if (fs.existsSync(full) && fs.existsSync(indexHtml)) {
      return full;
    }
  }
  return null;
}

const staticDir = resolveFrontendDir();
if (staticDir) {
  app.use(express.static(staticDir));
  // fallback para SPA
  app.get("*", (req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
} else {
  console.warn("⚠ No se encontró index.html. Seteá FRONTEND_DIR o ubicá el front en public/, frontend/, dist/ o raíz.");
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
