import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Enable JSON request body parsing with size limits for base64 image uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  const dbPath = path.join(__dirname, "src", "data", "db.json");

  // Helper to read database
  function readDB() {
    try {
      if (!fs.existsSync(dbPath)) {
        // Fallback directory creation
        fs.mkdirSync(path.dirname(dbPath), { recursive: true });
        const defaultJSON = {
          actividades: [],
          desvios: [],
          salud_registros: [],
          observacionesDia: ""
        };
        fs.writeFileSync(dbPath, JSON.stringify(defaultJSON, null, 2), "utf8");
      }
      const data = fs.readFileSync(dbPath, "utf8");
      return JSON.parse(data);
    } catch (e) {
      console.error("Error reading database:", e);
      return { actividades: [], desvios: [], salud_registros: [], observacionesDia: "" };
    }
  }

  // Helper to write database
  function writeDB(data: any) {
    try {
      fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf8");
    } catch (e) {
      console.error("Error writing database:", e);
    }
  }

  // API Routes: Actividades
  app.get("/api/actividades", (req, res) => {
    const db = readDB();
    res.json(db.actividades || []);
  });

  app.post("/api/actividades", (req, res) => {
    const db = readDB();
    const nuevaActividad = req.body;
    if (!nuevaActividad.id) {
      nuevaActividad.id = Date.now();
    }
    db.actividades = db.actividades || [];
    db.actividades.push(nuevaActividad);
    writeDB(db);
    res.status(201).json(nuevaActividad);
  });

  app.delete("/api/actividades/:id", (req, res) => {
    const db = readDB();
    const id = parseInt(req.params.id);
    db.actividades = (db.actividades || []).filter((a: any) => a.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  // API Routes: Desvios
  app.get("/api/desvios", (req, res) => {
    const db = readDB();
    res.json(db.desvios || []);
  });

  app.post("/api/desvios", (req, res) => {
    const db = readDB();
    const nuevoDesvio = req.body;
    if (!nuevoDesvio.id) {
      nuevoDesvio.id = Date.now();
    }
    db.desvios = db.desvios || [];
    db.desvios.push(nuevoDesvio);
    writeDB(db);
    res.status(201).json(nuevoDesvio);
  });

  app.put("/api/desvios/:id", (req, res) => {
    const db = readDB();
    const id = parseInt(req.params.id);
    db.desvios = db.desvios || [];
    const idx = db.desvios.findIndex((d: any) => d.id === id);
    if (idx !== -1) {
      db.desvios[idx] = { ...db.desvios[idx], ...req.body };
      writeDB(db);
      res.json(db.desvios[idx]);
    } else {
      res.status(404).json({ error: "Desvío no encontrado" });
    }
  });

  app.delete("/api/desvios/:id", (req, res) => {
    const db = readDB();
    const id = parseInt(req.params.id);
    db.desvios = (db.desvios || []).filter((d: any) => d.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  // API Routes: Salud Registros
  app.get("/api/salud/registros", (req, res) => {
    const db = readDB();
    res.json(db.salud_registros || []);
  });

  app.post("/api/salud/registros", (req, res) => {
    const db = readDB();
    const nuevoRegistro = req.body;
    if (!nuevoRegistro.id) {
      nuevoRegistro.id = Date.now();
    }
    db.salud_registros = db.salud_registros || [];
    db.salud_registros.unshift(nuevoRegistro);
    writeDB(db);
    res.status(201).json(nuevoRegistro);
  });

  app.put("/api/salud/registros/:id", (req, res) => {
    const db = readDB();
    const id = parseInt(req.params.id);
    db.salud_registros = db.salud_registros || [];
    const idx = db.salud_registros.findIndex((r: any) => r.id === id);
    if (idx !== -1) {
      db.salud_registros[idx] = { ...db.salud_registros[idx], ...req.body };
      writeDB(db);
      res.json(db.salud_registros[idx]);
    } else {
      res.status(404).json({ error: "Registro de salud no encontrado" });
    }
  });

  app.delete("/api/salud/registros/:id", (req, res) => {
    const db = readDB();
    const id = parseInt(req.params.id);
    db.salud_registros = (db.salud_registros || []).filter((r: any) => r.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  // API Routes: Observaciones Dia (global o por dia)
  app.get("/api/observaciones_dia", (req, res) => {
    const db = readDB();
    res.json({ observacionesDia: db.observacionesDia || "" });
  });

  app.post("/api/observaciones_dia", (req, res) => {
    const db = readDB();
    db.observacionesDia = req.body.observacionesDia || "";
    writeDB(db);
    res.json({ success: true });
  });

  // static JSON employees list route
  app.get("/api/empleados", (req, res) => {
    try {
      const empleadosPath = path.join(__dirname, "src", "data", "empleados.json");
      const data = fs.readFileSync(empleadosPath, "utf8");
      res.json(JSON.parse(data));
    } catch (e) {
      console.error("Error reading employees:", e);
      res.status(500).json({ error: "No se pudieron precargar los empleados." });
    }
  });

  // Reset/clean database API
  app.post("/api/config/reset", (req, res) => {
    const db = {
      actividades: [],
      desvios: [],
      salud_registros: [],
      observacionesDia: ""
    };
    writeDB(db);
    res.json({ success: true });
  });

  // Hot module replacement disabling or enabling Vite middlewares
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
