import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, getDocs, getDoc, setDoc, deleteDoc } from "firebase/firestore";

const myFilename = typeof __filename !== "undefined" ? __filename : fileURLToPath(import.meta.url);
const myDirname = typeof __dirname !== "undefined" ? __dirname : path.dirname(myFilename);

// Read Firebase configurations
const configPath = path.join(process.cwd(), "firebase-applet-config.json");
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));

// Initialize Firebase App & Firestore Database
const appFirebase = initializeApp(firebaseConfig);
const db = getFirestore(appFirebase, firebaseConfig.firestoreDatabaseId);

async function migrateDbToFirestore() {
  const localDbPath = path.join(myDirname, "src", "data", "db.json");
  if (fs.existsSync(localDbPath)) {
    try {
      // Check if migration has already been completed before by checking a Firestore sentinel document
      const sentinelRef = doc(db, "config", "migration_completed");
      const sentinelSnap = await getDoc(sentinelRef).catch(() => null);
      
      if (sentinelSnap && sentinelSnap.exists()) {
        console.log("Migration sentinel found in Firestore. Skipping redundant migration to avoid exhausting write quota.");
        try {
          fs.renameSync(localDbPath, localDbPath + ".bak");
        } catch (e) {}
        return;
      }

      const data = JSON.parse(fs.readFileSync(localDbPath, "utf8"));
      console.log("Found local database file. Checking and Migrating to Cloud Firestore...");
      
      // Migrate actividades
      if (Array.isArray(data.actividades) && data.actividades.length > 0) {
        console.log(`Migrating ${data.actividades.length} actividades...`);
        for (const act of data.actividades) {
          const id = act.id ? String(act.id) : String(Date.now());
          await setDoc(doc(db, "actividades", id), act);
        }
      }
      
      // Migrate desvios
      if (Array.isArray(data.desvios) && data.desvios.length > 0) {
        console.log(`Migrating ${data.desvios.length} desvios...`);
        for (const des of data.desvios) {
          const id = des.id ? String(des.id) : String(Date.now());
          await setDoc(doc(db, "desvios", id), des);
        }
      }

      // Migrate salud_registros
      if (Array.isArray(data.salud_registros) && data.salud_registros.length > 0) {
        console.log(`Migrating ${data.salud_registros.length} salud_registros...`);
        for (const sal of data.salud_registros) {
          const id = sal.id ? String(sal.id) : String(Date.now());
          await setDoc(doc(db, "salud_registros", id), sal);
        }
      }

      // Migrate observacionesDia
      if (data.observacionesDia) {
        console.log("Migrating observacionesDia...");
        await setDoc(doc(db, "observaciones_dia", "global"), { observacionesDia: data.observacionesDia });
      }

      // Migrate inspecciones
      if (Array.isArray(data.inspecciones) && data.inspecciones.length > 0) {
        console.log(`Migrating ${data.inspecciones.length} inspecciones...`);
        for (const ins of data.inspecciones) {
          const id = ins.id ? String(ins.id) : String(Date.now());
          await setDoc(doc(db, "inspecciones", id), ins);
        }
      }
      
      // Create sentinel in the database
      await setDoc(sentinelRef, { completed: true, migratedAt: new Date().toISOString() });
      
      // Rename local file to bak to safeguard against repeating migration
      fs.renameSync(localDbPath, localDbPath + ".bak");
      console.log("Migration to Google Cloud Firestore completed successfully!");
    } catch (e) {
      console.error("Failed to migrate local database to Cloud Firestore:", e);
    }
  }
}

async function seedActividadesIfEmpty() {
  try {
    const qSnap = await getDocs(collection(db, "actividades"));
    if (qSnap.empty) {
      console.log("Actividades collection is empty in Firestore. Seeding standard activities...");
      const todayStr = new Date().toISOString().slice(0, 10);
      const yesterdayStr = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

      const seedList = [
        // Today's activities
        {
          id: Date.now() - 10000,
          fecha: todayStr,
          hora: "06:15",
          actividad: "Recepción y control de ingreso: verificación del uso adecuado de calzado punta de acero y cascos protectores en el personal que ingresa al turno mañana.",
          area: "Acceso Principal",
          foto: ""
        },
        {
          id: Date.now() - 9000,
          fecha: todayStr,
          hora: "07:30",
          actividad: "Charla diaria de capacitación de 5 minutos sobre la prevención de riesgos de cortes en líneas de despostada y el correcto uso del guante de malla de acero.",
          area: "Sala de Faena / Despostada",
          foto: ""
        },
        {
          id: Date.now() - 8000,
          fecha: todayStr,
          hora: "09:45",
          actividad: "Monitoreo preventivo del sensor de concentración de amoníaco en rack de compresores. Estado óptimo y alarmas sonoras funcionales.",
          area: "Sala de Máquinas",
          foto: ""
        },
        {
          id: Date.now() - 7000,
          fecha: todayStr,
          hora: "11:30",
          actividad: "Inspección de orden y limpieza (5S) en pasillos principales. Se detectó manguera de presión obstruyendo el paso y se procede a ordenar.",
          area: "Planta General",
          foto: ""
        },
        {
          id: Date.now() - 6000,
          fecha: todayStr,
          hora: "13:15",
          actividad: "Supervisión del comedor de planta durante el almuerzo: control de flujo seguro, distanciamiento en zonas calientes e inspección de salidas de emergencia.",
          area: "Comedor",
          foto: ""
        },
        {
          id: Date.now() - 5000,
          fecha: todayStr,
          hora: "14:45",
          actividad: "Inspección periódica de extintores y mangueras contra incendios de la zona logística. Tarjetas de habilitación actualizadas al día.",
          area: "Depíso / Logística",
          foto: ""
        },
        {
          id: Date.now() - 4000,
          fecha: todayStr,
          hora: "16:30",
          actividad: "Control e inventario de insumos de emergencia en el Botiquín Central y verificación operativa del equipo de Lavaojos de Emergencia.",
          area: "Enfermería",
          foto: ""
        },
        // Yesterday's activities
        {
          id: Date.now() - 3000,
          fecha: yesterdayStr,
          hora: "07:00",
          actividad: "Recorrido de inspección inicial por pasillos internos de la planta. Verificación de iluminación adecuada y estado de pisos secos.",
          area: "Planta General",
          foto: ""
        },
        {
          id: Date.now() - 2000,
          fecha: yesterdayStr,
          hora: "08:30",
          actividad: "Capacitación en campo sobre ergonomía y posturas de levantamiento seguro de cargas pesadas al personal de Logística.",
          area: "Depóstio / Logística",
          foto: ""
        },
        {
          id: Date.now() - 1000,
          fecha: yesterdayStr,
          hora: "10:15",
          actividad: "Testeo de parada de emergencia en sierra de carcasas hidráulicas. Botón de detención operativo y tiempo de parada menor a 2 segundos.",
          area: "Sala de Faena",
          foto: ""
        },
        {
          id: Date.now() - 500,
          fecha: yesterdayStr,
          hora: "12:00",
          actividad: "Auditoría rápida del uso de protectores auditivos de tipo copa en zonas de alto nivel de ruido (Compresores y Envasado).",
          area: "Fábrica",
          foto: ""
        }
      ];

      for (const act of seedList) {
        await setDoc(doc(db, "actividades", String(act.id)), act);
      }
      console.log(`Successfully seeded ${seedList.length} activities into Firestore.`);
    } else {
      console.log(`Actividades collection is not empty (${qSnap.size} items present). Skipping auto-seed.`);
    }
  } catch (error) {
    console.error("Error running auto-seed for activities:", error);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  function handleApiError(res: any, error: any, defaultMsg: string) {
    const errMsg = error && error.message ? error.message : String(error);
    console.error(`API Error - ${defaultMsg}:`, error);
    if (errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("resource-exhausted") || (error && error.code === "resource-exhausted")) {
      return res.status(429).json({
        error: "Se ha alcanzado el límite diario de la base de datos (cuota gratuita de Firestore excedida). Se restablecerá mañana. Las operaciones de guardado están temporalmente suspendidas."
      });
    }
    return res.status(500).json({ error: defaultMsg, details: errMsg });
  }

  // Run the automatic cloud migration first
  await migrateDbToFirestore();
  // Auto-seed activities if empty
  await seedActividadesIfEmpty();

  // Enable JSON request body parsing with size limits for base64 image uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API Routes: Actividades
  app.get("/api/actividades", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "actividades"));
      const list: any[] = [];
      qSnap.forEach((doc) => {
        list.push(doc.data());
      });
      res.json(list);
    } catch (e) {
      handleApiError(res, e, "No se pudieron obtener las actividades.");
    }
  });

  app.post("/api/actividades", async (req, res) => {
    try {
      const nuevaActividad = req.body;
      if (!nuevaActividad.id) {
        nuevaActividad.id = Date.now();
      }
      const idStr = String(nuevaActividad.id);
      await setDoc(doc(db, "actividades", idStr), nuevaActividad);
      res.status(201).json(nuevaActividad);
    } catch (e) {
      handleApiError(res, e, "No se pudo registrar la actividad.");
    }
  });

  app.delete("/api/actividades/:id", async (req, res) => {
    try {
      const id = req.params.id;
      await deleteDoc(doc(db, "actividades", id));
      res.json({ success: true });
    } catch (e) {
      handleApiError(res, e, "No se pudo eliminar la actividad.");
    }
  });

  app.put("/api/actividades/:id", async (req, res) => {
    try {
      const id = req.params.id;
      const ref = doc(db, "actividades", id);
      const dSnap = await getDoc(ref);
      if (dSnap.exists()) {
        const updated = { ...dSnap.data(), ...req.body };
        await setDoc(ref, updated);
        res.json(updated);
      } else {
        res.status(404).json({ error: "Actividad no encontrada" });
      }
    } catch (e) {
      handleApiError(res, e, "No se pudo actualizar la actividad.");
    }
  });

  // API Routes: Desvios
  app.get("/api/desvios", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "desvios"));
      const list: any[] = [];
      qSnap.forEach((doc) => {
        list.push(doc.data());
      });
      res.json(list);
    } catch (e) {
      handleApiError(res, e, "No se pudieron obtener los desvíos.");
    }
  });

  app.post("/api/desvios", async (req, res) => {
    try {
      const nuevoDesvio = req.body;
      if (!nuevoDesvio.id) {
        nuevoDesvio.id = Date.now();
      }
      const idStr = String(nuevoDesvio.id);
      await setDoc(doc(db, "desvios", idStr), nuevoDesvio);
      res.status(201).json(nuevoDesvio);
    } catch (e) {
      handleApiError(res, e, "No se pudo registrar el desvío.");
    }
  });

  app.put("/api/desvios/:id", async (req, res) => {
    try {
      const id = req.params.id;
      const ref = doc(db, "desvios", id);
      const dSnap = await getDoc(ref);
      if (dSnap.exists()) {
        const updated = { ...dSnap.data(), ...req.body };
        await setDoc(ref, updated);
        res.json(updated);
      } else {
        res.status(404).json({ error: "Desvío no encontrado" });
      }
    } catch (e) {
      handleApiError(res, e, "No se pudo actualizar el desvío.");
    }
  });

  app.delete("/api/desvios/:id", async (req, res) => {
    try {
      const id = req.params.id;
      await deleteDoc(doc(db, "desvios", id));
      res.json({ success: true });
    } catch (e) {
      handleApiError(res, e, "No se pudo eliminar el desvío.");
    }
  });

  // API Routes: Salud Registros
  app.get("/api/salud/registros", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "salud_registros"));
      const list: any[] = [];
      qSnap.forEach((doc) => {
        list.push(doc.data());
      });
      list.sort((a, b) => (b.id || 0) - (a.id || 0));
      res.json(list);
    } catch (e) {
      handleApiError(res, e, "No se pudieron obtener los registros de salud.");
    }
  });

  app.post("/api/salud/registros", async (req, res) => {
    try {
      const nuevoRegistro = req.body;
      if (!nuevoRegistro.id) {
        nuevoRegistro.id = Date.now();
      }
      const idStr = String(nuevoRegistro.id);
      await setDoc(doc(db, "salud_registros", idStr), nuevoRegistro);
      res.status(201).json(nuevoRegistro);
    } catch (e) {
      handleApiError(res, e, "No se pudo registrar la atención médica.");
    }
  });

  app.put("/api/salud/registros/:id", async (req, res) => {
    try {
      const id = req.params.id;
      const ref = doc(db, "salud_registros", id);
      const dSnap = await getDoc(ref);
      if (dSnap.exists()) {
        const updated = { ...dSnap.data(), ...req.body };
        await setDoc(ref, updated);
        res.json(updated);
      } else {
        res.status(404).json({ error: "Registro de salud no encontrado" });
      }
    } catch (e) {
      handleApiError(res, e, "No se pudo actualizar el registro de salud.");
    }
  });

  app.delete("/api/salud/registros/:id", async (req, res) => {
    try {
      const id = req.params.id;
      await deleteDoc(doc(db, "salud_registros", id));
      res.json({ success: true });
    } catch (e) {
      handleApiError(res, e, "No se pudo eliminar el registro de salud.");
    }
  });

  // API Routes: Observaciones Dia
  app.get("/api/observaciones_dia", async (req, res) => {
    try {
      const ref = doc(db, "observaciones_dia", "global");
      const dSnap = await getDoc(ref);
      if (dSnap.exists()) {
        res.json({ observacionesDia: dSnap.data().observacionesDia || "" });
      } else {
        res.json({ observacionesDia: "" });
      }
    } catch (e) {
      handleApiError(res, e, "No se pudieron obtener las observaciones globales.");
    }
  });

  app.post("/api/observaciones_dia", async (req, res) => {
    try {
      const observacionesDia = req.body.observacionesDia || "";
      await setDoc(doc(db, "observaciones_dia", "global"), { observacionesDia });
      res.json({ success: true });
    } catch (e) {
      handleApiError(res, e, "No se pudieron guardar las observaciones globales.");
    }
  });

  // API Routes: Inspecciones SSO Checklist
  app.get("/api/inspecciones", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "inspecciones"));
      const list: any[] = [];
      qSnap.forEach((doc) => {
        list.push(doc.data());
      });
      res.json(list);
    } catch (e) {
      handleApiError(res, e, "No se pudieron obtener los checklists de inspección.");
    }
  });

  app.post("/api/inspecciones", async (req, res) => {
    try {
      const nuevaInspeccion = req.body;
      if (!nuevaInspeccion.id) {
        nuevaInspeccion.id = Date.now();
      }
      const idStr = String(nuevaInspeccion.id);
      await setDoc(doc(db, "inspecciones", idStr), nuevaInspeccion);
      res.status(201).json(nuevaInspeccion);
    } catch (e) {
      handleApiError(res, e, "No se pudo registrar la lista de verificación.");
    }
  });

  app.put("/api/inspecciones/:id", async (req, res) => {
    try {
      const id = req.params.id;
      const ref = doc(db, "inspecciones", id);
      const dSnap = await getDoc(ref);
      if (dSnap.exists()) {
        const updated = { ...dSnap.data(), ...req.body };
        await setDoc(ref, updated);
        res.json(updated);
      } else {
        res.status(404).json({ error: "Checklist not found" });
      }
    } catch (e) {
      handleApiError(res, e, "No se pudo actualizar la lista de verificación.");
    }
  });

  app.delete("/api/inspecciones/:id", async (req, res) => {
    try {
      const id = req.params.id;
      await deleteDoc(doc(db, "inspecciones", id));
      res.json({ success: true });
    } catch (e) {
      handleApiError(res, e, "No se pudo eliminar la lista de verificación.");
    }
  });

  // static JSON employees list route
  app.get("/api/empleados", (req, res) => {
    try {
      const empleadosPath = path.join(myDirname, "src", "data", "empleados.json");
      const data = fs.readFileSync(empleadosPath, "utf8");
      res.json(JSON.parse(data));
    } catch (e) {
      console.error("Error reading employees:", e);
      res.status(500).json({ error: "No se pudieron precargar los empleados." });
    }
  });

  // Reset/clean database API
  app.post("/api/config/reset", async (req, res) => {
    try {
      const acts = await getDocs(collection(db, "actividades"));
      const desvs = await getDocs(collection(db, "desvios"));
      const saluds = await getDocs(collection(db, "salud_registros"));
      const insps = await getDocs(collection(db, "inspecciones"));
      
      const deletePromises: Promise<void>[] = [];
      acts.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      desvs.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      saluds.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      insps.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      deletePromises.push(deleteDoc(doc(db, "observaciones_dia", "global")));

      await Promise.all(deletePromises);
      res.json({ success: true });
    } catch (e) {
      console.error("Error resetting database:", e);
      res.status(500).json({ error: "No se pudo limpiar la base de datos." });
    }
  });

  // Seed database with standard activities API
  app.post("/api/config/seed", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "actividades"));
      const deletePromises: Promise<void>[] = [];
      qSnap.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      await Promise.all(deletePromises);

      const todayStr = new Date().toISOString().slice(0, 10);
      const yesterdayStr = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

      const seedList = [
        {
          id: Date.now() - 10000,
          fecha: todayStr,
          hora: "06:15",
          actividad: "Recepción y control de ingreso: verificación del uso adecuado de calzado punta de acero y cascos protectores en el personal que ingresa al turno mañana.",
          area: "Acceso Principal",
          foto: ""
        },
        {
          id: Date.now() - 9000,
          fecha: todayStr,
          hora: "07:30",
          actividad: "Charla diaria de capacitación de 5 minutos sobre la prevención de riesgos de cortes en líneas de despostada y el correcto uso del guante de malla de acero.",
          area: "Sala de Faena / Despostada",
          foto: ""
        },
        {
          id: Date.now() - 8000,
          fecha: todayStr,
          hora: "09:45",
          actividad: "Monitoreo preventivo del sensor de concentración de amoníaco en rack de compresores. Estado óptimo y alarmas sonoras funcionales.",
          area: "Sala de Máquinas",
          foto: ""
        },
        {
          id: Date.now() - 7000,
          fecha: todayStr,
          hora: "11:30",
          actividad: "Inspección de orden y limpieza (5S) en pasillos principales. Se detectó manguera de presión obstruyendo el paso y se procede a ordenar.",
          area: "Planta General",
          foto: ""
        },
        {
          id: Date.now() - 6000,
          fecha: todayStr,
          hora: "13:15",
          actividad: "Supervisión del comedor de planta durante el almuerzo: control de flujo seguro, distanciamiento en zonas calientes e inspección de salidas de emergencia.",
          area: "Comedor",
          foto: ""
        },
        {
          id: Date.now() - 5000,
          fecha: todayStr,
          hora: "14:45",
          actividad: "Inspección periódica de extintores y mangueras contra incendios de la zona logística. Tarjetas de habilitación actualizadas al día.",
          area: "Depiso / Logística",
          foto: ""
        },
        {
          id: Date.now() - 4000,
          fecha: todayStr,
          hora: "16:30",
          actividad: "Control e inventario de insumos de emergencia en el Botiquín Central y verificación operativa del equipo de Lavaojos de Emergencia.",
          area: "Enfermería",
          foto: ""
        },
        {
          id: Date.now() - 3000,
          fecha: yesterdayStr,
          hora: "07:00",
          actividad: "Recorrido de inspección inicial por pasillos internos de la planta. Verificación de iluminación adecuada y estado de pisos secos.",
          area: "Planta General",
          foto: ""
        },
        {
          id: Date.now() - 2000,
          fecha: yesterdayStr,
          hora: "08:30",
          actividad: "Capacitación en campo sobre ergonomía y posturas de levantamiento seguro de cargas pesadas al personal de Logística.",
          area: "Depóstio / Logística",
          foto: ""
        },
        {
          id: Date.now() - 1000,
          fecha: yesterdayStr,
          hora: "10:15",
          actividad: "Testeo de parada de emergencia en sierra de carcasas hidráulicas. Botón de detención operativo y tiempo de parada menor a 2 segundos.",
          area: "Sala de Faena",
          foto: ""
        },
        {
          id: Date.now() - 500,
          fecha: yesterdayStr,
          hora: "12:00",
          actividad: "Auditoría rápida del uso de protectores auditivos de tipo copa en zonas de alto nivel de ruido (Compresores y Envasado).",
          area: "Fábrica",
          foto: ""
        }
      ];

      for (const act of seedList) {
        await setDoc(doc(db, "actividades", String(act.id)), act);
      }
      res.json({ success: true, count: seedList.length });
    } catch (e) {
      console.error("Error seeding activities:", e);
      res.status(500).json({ error: "No se pudieron restablecer las actividades diarias estándares." });
    }
  });

  // Backup database API
  app.get("/api/config/backup", async (req, res) => {
    try {
      const acts = (await getDocs(collection(db, "actividades"))).docs.map(d => d.data());
      const desvs = (await getDocs(collection(db, "desvios"))).docs.map(d => d.data());
      const saluds = (await getDocs(collection(db, "salud_registros"))).docs.map(d => d.data());
      const insps = (await getDocs(collection(db, "inspecciones"))).docs.map(d => d.data());
      const obsSnap = await getDoc(doc(db, "observaciones_dia", "global"));
      const obs = obsSnap.exists() ? obsSnap.data().observacionesDia || "" : "";

      res.json({
        actividades: acts,
        desvios: desvs,
        salud_registros: saluds,
        inspecciones: insps,
        observacionesDia: obs
      });
    } catch (e) {
      console.error("Error generating backup:", e);
      res.status(500).json({ error: "No se pudo generar la copia de seguridad." });
    }
  });

  // Restore/Import database API
  app.post("/api/config/restore", async (req, res) => {
    try {
      const backup = req.body;
      if (!backup || typeof backup !== "object") {
        return res.status(400).json({ error: "Formato de copia de seguridad inválido" });
      }

      // Restore de actividades
      if (Array.isArray(backup.actividades)) {
        for (const item of backup.actividades) {
          if (item && item.id) {
            await setDoc(doc(db, "actividades", String(item.id)), item);
          }
        }
      }

      // Restore de desvios
      if (Array.isArray(backup.desvios)) {
        for (const item of backup.desvios) {
          if (item && item.id) {
            await setDoc(doc(db, "desvios", String(item.id)), item);
          }
        }
      }

      // Restore de salud
      if (Array.isArray(backup.salud_registros)) {
        for (const item of backup.salud_registros) {
          if (item && item.id) {
            await setDoc(doc(db, "salud_registros", String(item.id)), item);
          }
        }
      }

      // Restore de inspecciones
      if (Array.isArray(backup.inspecciones)) {
        for (const item of backup.inspecciones) {
          if (item && item.id) {
            await setDoc(doc(db, "inspecciones", String(item.id)), item);
          }
        }
      }

      // Restore de obs
      if (typeof backup.observacionesDia === "string") {
        await setDoc(doc(db, "observaciones_dia", "global"), { observacionesDia: backup.observacionesDia });
      }

      res.json({ success: true });
    } catch (e) {
      console.error("Error restoring backup:", e);
      res.status(500).json({ error: "No se pudo restaurar la copia de seguridad." });
    }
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
