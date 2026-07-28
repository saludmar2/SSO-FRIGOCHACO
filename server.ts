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

// Local server-side JSON caching/fallback system for when Firestore exceeds its quota limits
const CACHE_DIR = path.join(process.cwd(), "data_cache");
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

const standardChecklist = [
  { id: "cm_01_07_embarque", fecha: "2026-07-01", responsable: "Tec. Jorge Miranda", area: "Embarque", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_01_07_playa", fecha: "2026-07-01", responsable: "Lic. Arnold Martínez", area: "Playa de Faena", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_03_07_laboratorio", fecha: "2026-07-03", responsable: "Lic. Arnold Martínez", area: "Laboratorio", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_03_07_caldera", fecha: "2026-07-03", responsable: "Tec. Jorge Miranda", area: "Caldera", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_03_07_venta", fecha: "2026-07-03", responsable: "Lic. Arnold Martínez", area: "Venta Local", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_06_07_empaque", fecha: "2026-07-06", responsable: "Tec. Jorge Miranda", area: "Empaque Secundario", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_08_07_despostada", fecha: "2026-07-08", responsable: "Lic. Arnold Martínez", area: "Despostada", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_10_07_menudencia", fecha: "2026-07-10", responsable: "Tec. Jorge Miranda", area: "Menudencia", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_13_07_deposito", fecha: "2026-07-13", responsable: "Lic. Arnold Martínez", area: "Depósito de Insumos", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_15_07_cocina", fecha: "2026-07-15", responsable: "Tec. Jorge Miranda", area: "Cocina", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_17_07_taller", fecha: "2026-07-17", responsable: "Lic. Arnold Martínez", area: "Taller de Mantenimiento", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_20_07_maquinas1", fecha: "2026-07-20", responsable: "Tec. Jorge Miranda", area: "Sala de Máquinas I", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_22_07_maquinas2", fecha: "2026-07-22", responsable: "Lic. Arnold Martínez", area: "Sala de Máquinas II", verificado: false, verificadoPor: "", fechaVerificacion: "" },
  { id: "cm_24_07_efluentes", fecha: "2026-07-24", responsable: "Tec. Jorge Miranda", area: "Efluentes", verificado: false, verificadoPor: "", fechaVerificacion: "" }
];

function getLocalCachePath(collectionName: string): string {
  return path.join(CACHE_DIR, `${collectionName}.json`);
}

function readLocalCache(collectionName: string): any[] {
  const filePath = getLocalCachePath(collectionName);
  if (fs.existsSync(filePath)) {
    try {
      const data = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
      if (collectionName === "checklist_mensual") {
        return [...standardChecklist];
      }
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error(`Error reading cache for ${collectionName}:`, e);
    }
  }
  if (collectionName === "checklist_mensual") {
    return [...standardChecklist];
  }
  return [];
}

function writeLocalCache(collectionName: string, data: any[]) {
  try {
    const filePath = getLocalCachePath(collectionName);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error(`Error writing cache for ${collectionName}:`, e);
  }
}

if (!fs.existsSync(getLocalCachePath("checklist_mensual"))) {
  writeLocalCache("checklist_mensual", standardChecklist);
}

// Seed from original db.json if available
const initialDbPath = path.join(myDirname, "src", "data", "db.json");
const initialDbBakPath = path.join(myDirname, "src", "data", "db.json.bak");
const sourceDbPath = fs.existsSync(initialDbPath) ? initialDbPath : (fs.existsSync(initialDbBakPath) ? initialDbBakPath : null);

if (sourceDbPath) {
  try {
    const parsed = JSON.parse(fs.readFileSync(sourceDbPath, "utf8"));
    if (parsed.actividades && !fs.existsSync(getLocalCachePath("actividades"))) {
      writeLocalCache("actividades", parsed.actividades);
    }
    if (parsed.desvios && !fs.existsSync(getLocalCachePath("desvios"))) {
      writeLocalCache("desvios", parsed.desvios);
    }
    if (parsed.salud_registros && !fs.existsSync(getLocalCachePath("salud_registros"))) {
      writeLocalCache("salud_registros", parsed.salud_registros);
    }
    if (parsed.inspecciones && !fs.existsSync(getLocalCachePath("inspecciones"))) {
      writeLocalCache("inspecciones", parsed.inspecciones);
    }
    if (parsed.checklist_mensual && parsed.checklist_mensual.length > 0) {
      writeLocalCache("checklist_mensual", parsed.checklist_mensual);
    }
    if (parsed.observacionesDia && !fs.existsSync(path.join(CACHE_DIR, "observaciones_dia.json"))) {
      fs.writeFileSync(path.join(CACHE_DIR, "observaciones_dia.json"), JSON.stringify({ observacionesDia: parsed.observacionesDia }), "utf8");
    }
  } catch (e) {
    console.error("Error loading sourceDbPath to local caches:", e);
  }
}

// 1. Corrección de la función mergeLists para preservar los datos locales recién creados
function mergeLists(collectionName: string, firestoreList: any[]): any[] {
  const localList = readLocalCache(collectionName);
  const map = new Map();

  // Insertar primero los datos locales
  for (const item of localList) {
    if (item && item.id) {
      map.set(String(item.id), item);
    }
  }

  // Fusionar con los datos de Firestore sin sobreescribir datos locales más recientes
  for (const item of firestoreList) {
    if (item && item.id) {
      const idStr = String(item.id);
      if (!map.has(idStr)) {
        map.set(idStr, item);
      } else {
        const localItem = map.get(idStr);
        // Si el objeto de Firestore tiene más información o estados actualizados, lo usamos
        if (JSON.stringify(item).length >= JSON.stringify(localItem).length) {
          map.set(idStr, item);
        }
      }
    }
  }

  const merged = Array.from(map.values());

  // Guardar la lista fusionada en la caché local si hubo cambios verdaderos
  writeLocalCache(collectionName, merged);
  return merged;
}

let isSyncing = false;
async function syncLocalCacheToFirestore() {
  // Disabled auto-full sync loop to prevent hitting Firestore daily write quotas
  return;
}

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

async function seedChecklistIfEmpty() {
  try {
    const qSnap = await getDocs(collection(db, "checklist_mensual"));
    if (qSnap.empty) {
      console.log("checklist_mensual collection is empty in Firestore. Seeding standard monthly checklist for July 2026...");
      const seedChecklist = [
        { id: "cm_01_07_embarque", fecha: "2026-07-01", responsable: "Tec. Jorge Miranda", area: "Embarque", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_01_07_playa", fecha: "2026-07-01", responsable: "Lic. Arnold Martínez", area: "Playa de Faena", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_03_07_laboratorio", fecha: "2026-07-03", responsable: "Lic. Arnold Martínez", area: "Laboratorio", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_03_07_caldera", fecha: "2026-07-03", responsable: "Tec. Jorge Miranda", area: "Caldera", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_03_07_venta", fecha: "2026-07-03", responsable: "Lic. Arnold Martínez", area: "Venta Local", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_06_07_empaque", fecha: "2026-07-06", responsable: "Tec. Jorge Miranda", area: "Empaque Secundario", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_08_07_despostada", fecha: "2026-07-08", responsable: "Lic. Arnold Martínez", area: "Despostada", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_10_07_menudencia", fecha: "2026-07-10", responsable: "Tec. Jorge Miranda", area: "Menudencia", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_13_07_deposito", fecha: "2026-07-13", responsable: "Lic. Arnold Martínez", area: "Depósito de Insumos", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_15_07_cocina", fecha: "2026-07-15", responsable: "Tec. Jorge Miranda", area: "Cocina", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_17_07_taller", fecha: "2026-07-17", responsable: "Lic. Arnold Martínez", area: "Taller de Mantenimiento", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_20_07_maquinas1", fecha: "2026-07-20", responsable: "Tec. Jorge Miranda", area: "Sala de Máquinas I", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_22_07_maquinas2", fecha: "2026-07-22", responsable: "Lic. Arnold Martínez", area: "Sala de Máquinas II", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_24_07_efluentes", fecha: "2026-07-24", responsable: "Tec. Jorge Miranda", area: "Efluentes", verificado: false, verificadoPor: "", fechaVerificacion: "" }
      ];

      for (const item of seedChecklist) {
        await setDoc(doc(db, "checklist_mensual", item.id), item);
      }
      console.log(`Successfully seeded ${seedChecklist.length} monthly checklist items into Firestore.`);
    } else {
      console.log(`checklist_mensual collection is not empty (${qSnap.size} items). Skipping auto-seed.`);
    }
  } catch (error) {
    console.error("Error running auto-seed for checklist_mensual:", error);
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

  // Run the automatic cloud migration first (non-blocking background task)
  migrateDbToFirestore()
    .then(async () => {
      // Auto-seed activities if empty
      await seedActividadesIfEmpty().catch(() => {});
      // Auto-seed monthly checklist if empty
      await seedChecklistIfEmpty().catch(() => {});
    })
    .catch((err) => {
      console.error("Error during database migration or seeding:", err);
    });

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
      const merged = mergeLists("actividades", list);
      res.json(merged);
    } catch (e: any) {
      console.warn("Firestore collection 'actividades' not readable due to:", e.message || e);
      const list = readLocalCache("actividades");
      res.json(list);
    }
  });

  app.post("/api/actividades", async (req, res) => {
    try {
      const nuevaActividad = req.body;
      if (!nuevaActividad.id) {
        nuevaActividad.id = Date.now();
      }
      const idStr = String(nuevaActividad.id);

      // 1. Guardar localmente de inmediato
      const list = readLocalCache("actividades");
      const updatedList = list.filter((item: any) => String(item.id) !== idStr);
      updatedList.unshift(nuevaActividad);
      writeLocalCache("actividades", updatedList);

      // 2. Guardar en Firestore
      try {
        await setDoc(doc(db, "actividades", idStr), nuevaActividad);
      } catch (e: any) {
        console.warn("No se pudo escribir en Firestore (usando respaldo local):", e.message || e);
      }

      res.status(201).json(nuevaActividad);
    } catch (error) {
      handleApiError(res, error, "Error al guardar la actividad");
    }
  });

  app.delete("/api/actividades/:id", async (req, res) => {
    const id = req.params.id;

    // Remove from local cache
    const list = readLocalCache("actividades");
    const updatedList = list.filter((item: any) => String(item.id) !== String(id));
    writeLocalCache("actividades", updatedList);

    // Background delete from Firestore
    deleteDoc(doc(db, "actividades", id)).catch((e: any) => {
      console.warn("Firestore collection 'actividades' not deletable (background sync failed):", e.message || e);
    });

    res.json({ success: true });
  });

  app.put("/api/actividades/:id", async (req, res) => {
    const id = req.params.id;
    const body = req.body;

    // Update local cache
    const list = readLocalCache("actividades");
    let found = false;
    const updatedList = list.map((item: any) => {
      if (String(item.id) === String(id)) {
        found = true;
        return { ...item, ...body };
      }
      return item;
    });
    const updatedItem = found ? updatedList.find((item: any) => String(item.id) === String(id)) : { id, ...body };
    if (!found) {
      updatedList.unshift(updatedItem);
    }
    writeLocalCache("actividades", updatedList);

    // Background update to Firestore
    const ref = doc(db, "actividades", id);
    setDoc(ref, updatedItem).catch((e: any) => {
      console.warn("Firestore collection 'actividades' not editable (background sync failed):", e.message || e);
    });

    res.json(updatedItem);
  });

  // API Routes: Desvios
  app.get("/api/desvios", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "desvios"));
      const list: any[] = [];
      qSnap.forEach((doc) => {
        list.push(doc.data());
      });
      const merged = mergeLists("desvios", list);
      res.json(merged);
    } catch (e: any) {
      console.warn("Firestore collection 'desvios' not readable:", e.message || e);
      const list = readLocalCache("desvios");
      res.json(list);
    }
  });

  app.post("/api/desvios", async (req, res) => {
    const nuevoDesvio = req.body;
    if (!nuevoDesvio.id) {
      nuevoDesvio.id = Date.now();
    }
    const idStr = String(nuevoDesvio.id);

    // Update local cache
    const list = readLocalCache("desvios");
    const updatedList = list.filter((item: any) => String(item.id) !== idStr);
    updatedList.unshift(nuevoDesvio);
    writeLocalCache("desvios", updatedList);

    // Background write to Firestore
    setDoc(doc(db, "desvios", idStr), nuevoDesvio).catch((e: any) => {
      console.warn("Firestore collection 'desvios' not writable (background sync failed):", e.message || e);
    });

    res.status(201).json(nuevoDesvio);
  });

  app.put("/api/desvios/:id", async (req, res) => {
    const id = req.params.id;
    const body = req.body;

    // Update local cache
    const list = readLocalCache("desvios");
    let found = false;
    const updatedList = list.map((item: any) => {
      if (String(item.id) === String(id)) {
        found = true;
        return { ...item, ...body };
      }
      return item;
    });
    const updatedItem = found ? updatedList.find((item: any) => String(item.id) === String(id)) : { id, ...body };
    if (!found) {
      updatedList.unshift(updatedItem);
    }
    writeLocalCache("desvios", updatedList);

    // Background update to Firestore
    const ref = doc(db, "desvios", id);
    setDoc(ref, updatedItem).catch((e: any) => {
      console.warn("Firestore collection 'desvios' not editable (background sync failed):", e.message || e);
    });

    res.json(updatedItem);
  });

  app.delete("/api/desvios/:id", async (req, res) => {
    const id = req.params.id;

    // Update local cache
    const list = readLocalCache("desvios");
    const updatedList = list.filter((item: any) => String(item.id) !== String(id));
    writeLocalCache("desvios", updatedList);

    // Background delete from Firestore
    deleteDoc(doc(db, "desvios", id)).catch((e: any) => {
      console.warn("Firestore collection 'desvios' not deletable (background sync failed):", e.message || e);
    });

    res.json({ success: true });
  });

  // API Routes: Salud Registros
  app.get("/api/salud/registros", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "salud_registros"));
      const list: any[] = [];
      qSnap.forEach((doc) => {
        list.push(doc.data());
      });
      const merged = mergeLists("salud_registros", list);
      merged.sort((a, b) => (b.id || 0) - (a.id || 0));
      res.json(merged);
    } catch (e: any) {
      console.warn("Firestore collection 'salud_registros' not readable:", e.message || e);
      const list = readLocalCache("salud_registros");
      list.sort((a, b) => (b.id || 0) - (a.id || 0));
      res.json(list);
    }
  });

  app.post("/api/salud/registros", async (req, res) => {
    const nuevoRegistro = req.body;
    if (!nuevoRegistro.id) {
      nuevoRegistro.id = Date.now();
    }
    const idStr = String(nuevoRegistro.id);

    // Update local cache
    const list = readLocalCache("salud_registros");
    const updatedList = list.filter((item: any) => String(item.id) !== idStr);
    updatedList.unshift(nuevoRegistro);
    writeLocalCache("salud_registros", updatedList);

    // Background write to Firestore
    setDoc(doc(db, "salud_registros", idStr), nuevoRegistro).catch((e: any) => {
      console.warn("Firestore collection 'salud_registros' not writable (background sync failed):", e.message || e);
    });

    res.status(201).json(nuevoRegistro);
  });

  app.put("/api/salud/registros/:id", async (req, res) => {
    const id = req.params.id;
    const body = req.body;

    // Update local cache
    const list = readLocalCache("salud_registros");
    let found = false;
    const updatedList = list.map((item: any) => {
      if (String(item.id) === String(id)) {
        found = true;
        return { ...item, ...body };
      }
      return item;
    });
    const updatedItem = found ? updatedList.find((item: any) => String(item.id) === String(id)) : { id, ...body };
    if (!found) {
      updatedList.unshift(updatedItem);
    }
    writeLocalCache("salud_registros", updatedList);

    // Background update to Firestore
    const ref = doc(db, "salud_registros", id);
    setDoc(ref, updatedItem).catch((e: any) => {
      console.warn("Firestore collection 'salud_registros' not editable (background sync failed):", e.message || e);
    });

    res.json(updatedItem);
  });

  app.delete("/api/salud/registros/:id", async (req, res) => {
    const id = req.params.id;

    // Update local cache
    const list = readLocalCache("salud_registros");
    const updatedList = list.filter((item: any) => String(item.id) !== String(id));
    writeLocalCache("salud_registros", updatedList);

    // Background delete from Firestore
    deleteDoc(doc(db, "salud_registros", id)).catch((e: any) => {
      console.warn("Firestore collection 'salud_registros' not deletable (background sync failed):", e.message || e);
    });

    res.json({ success: true });
  });

  // API Routes: Observaciones Dia
  app.get("/api/observaciones_dia", async (req, res) => {
    try {
      const ref = doc(db, "observaciones_dia", "global");
      const dSnap = await getDoc(ref);
      if (dSnap.exists()) {
        const obs = dSnap.data().observacionesDia || "";
        fs.writeFileSync(path.join(CACHE_DIR, "observaciones_dia.json"), JSON.stringify({ observacionesDia: obs }), "utf8");
        res.json({ observacionesDia: obs });
      } else {
        res.json({ observacionesDia: "" });
      }
    } catch (e: any) {
      console.warn("Firestore 'observaciones_dia/global' not readable:", e.message || e);
      const filePath = path.join(CACHE_DIR, "observaciones_dia.json");
      if (fs.existsSync(filePath)) {
        try {
          const content = fs.readFileSync(filePath, "utf8");
          return res.json(JSON.parse(content));
        } catch (err) {}
      }
      res.json({ observacionesDia: "" });
    }
  });

  app.post("/api/observaciones_dia", async (req, res) => {
    const observacionesDia = req.body.observacionesDia || "";
    fs.writeFileSync(path.join(CACHE_DIR, "observaciones_dia.json"), JSON.stringify({ observacionesDia }), "utf8");
    
    // Background write to Firestore
    setDoc(doc(db, "observaciones_dia", "global"), { observacionesDia }).catch((e: any) => {
      console.warn("Firestore 'observaciones_dia/global' not writable (background sync failed):", e.message || e);
    });

    res.json({ success: true });
  });

  // API Routes: Inspecciones SSO Checklist
  app.get("/api/inspecciones", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "inspecciones"));
      const list: any[] = [];
      qSnap.forEach((doc) => {
        list.push(doc.data());
      });
      const merged = mergeLists("inspecciones", list);
      res.json(merged);
    } catch (e: any) {
      console.warn("Firestore collection 'inspecciones' not readable:", e.message || e);
      const list = readLocalCache("inspecciones");
      res.json(list);
    }
  });

  app.post("/api/inspecciones", async (req, res) => {
    const nuevaInspeccion = req.body;
    if (!nuevaInspeccion.id) {
      nuevaInspeccion.id = Date.now();
    }
    const idStr = String(nuevaInspeccion.id);

    // Update local cache
    const list = readLocalCache("inspecciones");
    const updatedList = list.filter((item: any) => String(item.id) !== idStr);
    updatedList.unshift(nuevaInspeccion);
    writeLocalCache("inspecciones", updatedList);

    // Background write to Firestore
    setDoc(doc(db, "inspecciones", idStr), nuevaInspeccion).catch((e: any) => {
      console.warn("Firestore collection 'inspecciones' not writable (background sync failed):", e.message || e);
    });

    res.status(201).json(nuevaInspeccion);
  });

  app.put("/api/inspecciones/:id", async (req, res) => {
    const id = req.params.id;
    const body = req.body;

    // Update local cache
    const list = readLocalCache("inspecciones");
    let found = false;
    const updatedList = list.map((item: any) => {
      if (String(item.id) === String(id)) {
        found = true;
        return { ...item, ...body };
      }
      return item;
    });
    const updatedItem = found ? updatedList.find((item: any) => String(item.id) === String(id)) : { id, ...body };
    if (!found) {
      updatedList.unshift(updatedItem);
    }
    writeLocalCache("inspecciones", updatedList);

    // Background update to Firestore
    const ref = doc(db, "inspecciones", id);
    setDoc(ref, updatedItem).catch((e: any) => {
      console.warn("Firestore collection 'inspecciones' not editable (background sync failed):", e.message || e);
    });

    res.json(updatedItem);
  });

  app.delete("/api/inspecciones/:id", async (req, res) => {
    const id = req.params.id;

    // Update local cache
    const list = readLocalCache("inspecciones");
    const updatedList = list.filter((item: any) => String(item.id) !== String(id));
    writeLocalCache("inspecciones", updatedList);

    // Background delete from Firestore
    deleteDoc(doc(db, "inspecciones", id)).catch((e: any) => {
      console.warn("Firestore collection 'inspecciones' not deletable (background sync failed):", e.message || e);
    });

    res.json({ success: true });
  });

  // API Routes: Checklist Mensual (Planificación)
  app.get("/api/checklist_mensual", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "checklist_mensual"));
      const list: any[] = [];
      qSnap.forEach((doc) => {
        list.push(doc.data());
      });
      const merged = mergeLists("checklist_mensual", list);
      res.json(merged);
    } catch (e: any) {
      console.warn("Firestore collection 'checklist_mensual' not readable:", e.message || e);
      const list = readLocalCache("checklist_mensual");
      res.json(list);
    }
  });

  app.post("/api/checklist_mensual", async (req, res) => {
    const nuevoItem = req.body;
    if (!nuevoItem.id) {
      nuevoItem.id = "cm_" + Date.now();
    }
    const idStr = String(nuevoItem.id);

    // Update local cache
    const list = readLocalCache("checklist_mensual");
    const updatedList = list.filter((item: any) => String(item.id) !== idStr);
    updatedList.push(nuevoItem);
    writeLocalCache("checklist_mensual", updatedList);

    // Background write to Firestore
    setDoc(doc(db, "checklist_mensual", idStr), nuevoItem).catch((e: any) => {
      console.warn("Firestore collection 'checklist_mensual' not writable (background sync failed):", e.message || e);
    });

    res.status(201).json(nuevoItem);
  });

  app.put("/api/checklist_mensual/:id", async (req, res) => {
    const id = req.params.id;
    const body = req.body;

    // Update local cache
    const list = readLocalCache("checklist_mensual");
    let found = false;
    const updatedList = list.map((item: any) => {
      if (String(item.id) === String(id)) {
        found = true;
        return { ...item, ...body };
      }
      return item;
    });
    const updatedItem = found ? updatedList.find((item: any) => String(item.id) === String(id)) : { id, ...body };
    if (!found) {
      updatedList.push(updatedItem);
    }
    writeLocalCache("checklist_mensual", updatedList);

    // Background update to Firestore
    const ref = doc(db, "checklist_mensual", id);
    setDoc(ref, updatedItem).catch((e: any) => {
      console.warn("Firestore collection 'checklist_mensual' not editable (background sync failed):", e.message || e);
    });

    res.json(updatedItem);
  });

  app.delete("/api/checklist_mensual/:id", async (req, res) => {
    const id = req.params.id;

    // Update local cache
    const list = readLocalCache("checklist_mensual");
    const updatedList = list.filter((item: any) => String(item.id) !== String(id));
    writeLocalCache("checklist_mensual", updatedList);

    // Background delete from Firestore
    deleteDoc(doc(db, "checklist_mensual", id)).catch((e: any) => {
      console.warn("Firestore collection 'checklist_mensual' not deletable (background sync failed):", e.message || e);
    });

    res.json({ success: true });
  });

  // API Routes: Bioseguridad Checklist (FOR-802-04)
  app.get("/api/bioseguridad", async (req, res) => {
    try {
      const qSnap = await getDocs(collection(db, "bioseguridad"));
      const list: any[] = [];
      qSnap.forEach((doc) => {
        list.push(doc.data());
      });
      const merged = mergeLists("bioseguridad", list);
      res.json(merged);
    } catch (e: any) {
      console.warn("Firestore collection 'bioseguridad' not readable:", e.message || e);
      const list = readLocalCache("bioseguridad");
      res.json(list);
    }
  });

  app.post("/api/bioseguridad", async (req, res) => {
    const nuevoItem = req.body;
    if (!nuevoItem.id) {
      nuevoItem.id = "bio_" + Date.now();
    }
    const idStr = String(nuevoItem.id);

    // Update local cache
    const list = readLocalCache("bioseguridad");
    const updatedList = list.filter((item: any) => String(item.id) !== idStr);
    updatedList.push(nuevoItem);
    writeLocalCache("bioseguridad", updatedList);

    // Background write to Firestore
    setDoc(doc(db, "bioseguridad", idStr), nuevoItem).catch((e: any) => {
      console.warn("Firestore collection 'bioseguridad' not writable (background sync failed):", e.message || e);
    });

    res.status(201).json(nuevoItem);
  });

  app.put("/api/bioseguridad/:id", async (req, res) => {
    const id = req.params.id;
    const body = req.body;

    // Update local cache
    const list = readLocalCache("bioseguridad");
    let found = false;
    const updatedList = list.map((item: any) => {
      if (String(item.id) === String(id)) {
        found = true;
        return { ...item, ...body };
      }
      return item;
    });
    const updatedItem = found ? updatedList.find((item: any) => String(item.id) === String(id)) : { id, ...body };
    if (!found) {
      updatedList.push(updatedItem);
    }
    writeLocalCache("bioseguridad", updatedList);

    // Background update to Firestore
    const ref = doc(db, "bioseguridad", id);
    setDoc(ref, updatedItem).catch((e: any) => {
      console.warn("Firestore collection 'bioseguridad' not editable (background sync failed):", e.message || e);
    });

    res.json(updatedItem);
  });

  app.delete("/api/bioseguridad/:id", async (req, res) => {
    const id = req.params.id;

    // Update local cache
    const list = readLocalCache("bioseguridad");
    const updatedList = list.filter((item: any) => String(item.id) !== String(id));
    writeLocalCache("bioseguridad", updatedList);

    // Background delete from Firestore
    deleteDoc(doc(db, "bioseguridad", id)).catch((e: any) => {
      console.warn("Firestore collection 'bioseguridad' not deletable (background sync failed):", e.message || e);
    });

    res.json({ success: true });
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
      // Clean local cache files
      writeLocalCache("actividades", []);
      writeLocalCache("desvios", []);
      writeLocalCache("salud_registros", []);
      writeLocalCache("inspecciones", []);
      writeLocalCache("checklist_mensual", []);
      fs.writeFileSync(path.join(CACHE_DIR, "observaciones_dia.json"), JSON.stringify({ observacionesDia: "" }), "utf8");

      const acts = await getDocs(collection(db, "actividades")).catch(() => ({ docs: [] }));
      const desvs = await getDocs(collection(db, "desvios")).catch(() => ({ docs: [] }));
      const saluds = await getDocs(collection(db, "salud_registros")).catch(() => ({ docs: [] }));
      const insps = await getDocs(collection(db, "inspecciones")).catch(() => ({ docs: [] }));
      const cms = await getDocs(collection(db, "checklist_mensual")).catch(() => ({ docs: [] }));
      
      const deletePromises: Promise<void>[] = [];
      acts.docs.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      desvs.docs.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      saluds.docs.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      insps.docs.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      cms.docs.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      deletePromises.push(deleteDoc(doc(db, "observaciones_dia", "global")));

      await Promise.all(deletePromises).catch((err) => console.warn("Firestore delete failed during reset, cleared cache successfully."));
      res.json({ success: true });
    } catch (e) {
      console.error("Error resetting database:", e);
      res.status(500).json({ error: "No se pudo limpiar la base de datos." });
    }
  });

  // Seed standard monthly checklist API
  app.post("/api/config/seed_checklist", async (req, res) => {
    try {
      const seedChecklist = [
        { id: "cm_01_07_embarque", fecha: "2026-07-01", responsable: "Tec. Jorge Miranda", area: "Embarque", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_01_07_playa", fecha: "2026-07-01", responsable: "Lic. Arnold Martínez", area: "Playa de Faena", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_03_07_laboratorio", fecha: "2026-07-03", responsable: "Lic. Arnold Martínez", area: "Laboratorio", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_03_07_caldera", fecha: "2026-07-03", responsable: "Tec. Jorge Miranda", area: "Caldera", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_03_07_venta", fecha: "2026-07-03", responsable: "Lic. Arnold Martínez", area: "Venta Local", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_06_07_empaque", fecha: "2026-07-06", responsable: "Tec. Jorge Miranda", area: "Empaque Secundario", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_08_07_despostada", fecha: "2026-07-08", responsable: "Lic. Arnold Martínez", area: "Despostada", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_10_07_menudencia", fecha: "2026-07-10", responsable: "Tec. Jorge Miranda", area: "Menudencia", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_13_07_deposito", fecha: "2026-07-13", responsable: "Lic. Arnold Martínez", area: "Depósito de Insumos", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_15_07_cocina", fecha: "2026-07-15", responsable: "Tec. Jorge Miranda", area: "Cocina", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_17_07_taller", fecha: "2026-07-17", responsable: "Lic. Arnold Martínez", area: "Taller de Mantenimiento", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_20_07_maquinas1", fecha: "2026-07-20", responsable: "Tec. Jorge Miranda", area: "Sala de Máquinas I", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_22_07_maquinas2", fecha: "2026-07-22", responsable: "Lic. Arnold Martínez", area: "Sala de Máquinas II", verificado: false, verificadoPor: "", fechaVerificacion: "" },
        { id: "cm_24_07_efluentes", fecha: "2026-07-24", responsable: "Tec. Jorge Miranda", area: "Efluentes", verificado: false, verificadoPor: "", fechaVerificacion: "" }
      ];

      // Update local cache
      writeLocalCache("checklist_mensual", seedChecklist);

      const qSnap = await getDocs(collection(db, "checklist_mensual")).catch(() => ({ docs: [] }));
      const deletePromises: Promise<void>[] = [];
      qSnap.docs.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      await Promise.all(deletePromises).catch(() => {});

      for (const item of seedChecklist) {
        await setDoc(doc(db, "checklist_mensual", item.id), item).catch(() => {});
      }
      res.json({ success: true, count: seedChecklist.length });
    } catch (e) {
      console.error("Error seeding checklist_mensual:", e);
      res.status(500).json({ error: "No se pudo restablecer la planificación de checklist mensual." });
    }
  });

  // Seed database with standard activities API
  app.post("/api/config/seed", async (req, res) => {
    try {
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

      // Update local cache
      writeLocalCache("actividades", seedList);

      const qSnap = await getDocs(collection(db, "actividades")).catch(() => ({ docs: [] }));
      const deletePromises: Promise<void>[] = [];
      qSnap.docs.forEach(d => deletePromises.push(deleteDoc(d.ref)));
      await Promise.all(deletePromises).catch(() => {});

      for (const act of seedList) {
        await setDoc(doc(db, "actividades", String(act.id)), act).catch(() => {});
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
      let acts = readLocalCache("actividades");
      let desvs = readLocalCache("desvios");
      let saluds = readLocalCache("salud_registros");
      let insps = readLocalCache("inspecciones");
      let cms = readLocalCache("checklist_mensual");
      
      const filePath = path.join(CACHE_DIR, "observaciones_dia.json");
      let obs = "";
      if (fs.existsSync(filePath)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
          obs = parsed.observacionesDia || "";
        } catch (e) {}
      }

      // Try fetching from Firestore to get most up to date, fallback to cached JSON
      try {
        const fireActs = await getDocs(collection(db, "actividades"));
        if (!fireActs.empty) acts = fireActs.docs.map(d => d.data());
      } catch (err) {}
      try {
        const fireDesvs = await getDocs(collection(db, "desvios"));
        if (!fireDesvs.empty) desvs = fireDesvs.docs.map(d => d.data());
      } catch (err) {}
      try {
        const fireSaluds = await getDocs(collection(db, "salud_registros"));
        if (!fireSaluds.empty) saluds = fireSaluds.docs.map(d => d.data());
      } catch (err) {}
      try {
        const fireInsps = await getDocs(collection(db, "inspecciones"));
        if (!fireInsps.empty) insps = fireInsps.docs.map(d => d.data());
      } catch (err) {}
      try {
        const fireCms = await getDocs(collection(db, "checklist_mensual"));
        if (!fireCms.empty) cms = fireCms.docs.map(d => d.data());
      } catch (err) {}
      try {
        const obsSnap = await getDoc(doc(db, "observaciones_dia", "global"));
        if (obsSnap.exists()) obs = obsSnap.data().observacionesDia || "";
      } catch (err) {}

      res.json({
        actividades: acts,
        desvios: desvs,
        salud_registros: saluds,
        inspecciones: insps,
        checklist_mensual: cms,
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

      // Restore to local cache files
      if (Array.isArray(backup.actividades)) writeLocalCache("actividades", backup.actividades);
      if (Array.isArray(backup.desvios)) writeLocalCache("desvios", backup.desvios);
      if (Array.isArray(backup.salud_registros)) writeLocalCache("salud_registros", backup.salud_registros);
      if (Array.isArray(backup.inspecciones)) writeLocalCache("inspecciones", backup.inspecciones);
      if (Array.isArray(backup.checklist_mensual)) writeLocalCache("checklist_mensual", backup.checklist_mensual);
      if (typeof backup.observacionesDia === "string") {
        fs.writeFileSync(path.join(CACHE_DIR, "observaciones_dia.json"), JSON.stringify({ observacionesDia: backup.observacionesDia }), "utf8");
      }

      // Restore to Firestore (best effort)
      if (Array.isArray(backup.actividades)) {
         for (const item of backup.actividades) {
          if (item && item.id) {
            await setDoc(doc(db, "actividades", String(item.id)), item).catch(() => {});
          }
        }
      }

      if (Array.isArray(backup.desvios)) {
        for (const item of backup.desvios) {
          if (item && item.id) {
            await setDoc(doc(db, "desvios", String(item.id)), item).catch(() => {});
          }
        }
      }

      if (Array.isArray(backup.salud_registros)) {
        for (const item of backup.salud_registros) {
          if (item && item.id) {
            await setDoc(doc(db, "salud_registros", String(item.id)), item).catch(() => {});
          }
        }
      }

      if (Array.isArray(backup.inspecciones)) {
        for (const item of backup.inspecciones) {
          if (item && item.id) {
            await setDoc(doc(db, "inspecciones", String(item.id)), item).catch(() => {});
          }
        }
      }

      if (Array.isArray(backup.checklist_mensual)) {
        for (const item of backup.checklist_mensual) {
          if (item && item.id) {
            await setDoc(doc(db, "checklist_mensual", String(item.id)), item).catch(() => {});
          }
        }
      }

      if (typeof backup.observacionesDia === "string") {
        await setDoc(doc(db, "observaciones_dia", "global"), { observacionesDia: backup.observacionesDia }).catch(() => {});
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
