import React, { useState, useEffect, useRef } from "react";
import {
  Home,
  Shield,
  Trash2,
  Plus,
  Search,
  FileText,
  CheckCircle,
  TrendingUp,
  LogOut,
  Calendar,
  User,
  Clock,
  Heart,
  AlertTriangle,
  RefreshCw,
  Settings,
  Info,
  ChevronRight,
  Camera,
  Printer,
  UserPlus,
  X,
  Upload,
  Image
} from "lucide-react";

// Types corresponding to the backend storage
interface Actividad {
  id: number;
  fecha: string;
  hora: string;
  actividad: string;
  area: string;
  foto?: string;
}

interface Desvio {
  id: number;
  numero: string;
  fecha: string;
  area: string;
  tipo: string;
  resp: string;
  prioridad: string;
  fechaLimite: string;
  desc: string;
  riesgos: string;
  sol: string;
  obs: string;
  foto: string;
  estado: "Pendiente" | "Solucionado";
  resolucion: string;
  fotoResolucion: string;
  fechaResolucion: string;
}

interface SaludRegistro {
  id: number;
  tipoRegistro: string;
  rolProfesional: string;
  legajo: string;
  colaborador: string;
  cedula: string;
  sector: string;
  fechaIngreso: string;
  fecha: string;
  hora: string;
  medico: string;
  tipo: string;
  prioridad: string;
  estado: string;
  proximo: string;
  reposo: string;
  pa: string;
  fc: string;
  temp: string;
  dato: string;
  motivo: string;
  anamnesis: string;
  examen: string;
  diagnostico: string;
  tratamiento: string;
  conducta: string;
  obs: string;
}

interface Empleado {
  legajo: string;
  nombre: string;
  apellido: string;
  cedula: string;
  fechaIngreso: string;
  sector: string;
  grupo: string;
}

const USUARIOS = [
  { usuario: "arnold", clave: "SSO385", nombre: "Arnold" },
  { usuario: "jorge", clave: "SSO065", nombre: "Jorge" }
];

const PROFESIONALES_SALUD = [
  { nombre: "Enf. Gladys Benitez", rol: "basico", cargo: "Enfermería" },
  { nombre: "Lic. Arnold Martinez", rol: "basico", cargo: "Licenciado" },
  { nombre: "Tec. Jorge Miranda", rol: "basico", cargo: "Técnico" },
  { nombre: "Dr. Luis Mendoza", rol: "medico", cargo: "Médico" },
  { nombre: "Dr. Diego Acha", rol: "medico", cargo: "Médico" },
  { nombre: "Dr. Miguel Gonzalez", rol: "medico", cargo: "Médico" }
];

export default function App() {
  // Session / Authentication state
  const [usuarioActivo, setUsuarioActivo] = useState<{ usuario: string; nombre: string } | null>(() => {
    const saved = localStorage.getItem("fc_usuario_activo");
    return saved ? JSON.parse(saved) : null;
  });
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState(false);

  // Module state: 'selection' | 'seguridad' | 'salud'
  const [moduloActivo, setModuloActivo] = useState<"selection" | "seguridad" | "salud">("selection");

  // Global Date Filter in Seguridad module
  const [fechaGlobal, setFechaGlobal] = useState(() => new Date().toISOString().slice(0, 10));

  // Shared application raw lists from Backend APIs
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [desvios, setDesvios] = useState<Desvio[]>([]);
  const [saludRegistros, setSaludRegistros] = useState<SaludRegistro[]>([]);
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [observacionesDia, setObservacionesDia] = useState("");

  // Sub-page state in Seguridad module
  const [seguridadPage, setSeguridadPage] = useState<"inicio" | "actividades" | "desvios" | "resumen" | "informes" | "config" | "acerca">("inicio");
  const [filtroDesvios, setFiltroDesvios] = useState<"todos" | "Pendiente" | "Solucionado">("todos");

  // Modals inside Seguridad module
  const [showActividadModal, setShowActividadModal] = useState(false);
  const [showDesvioModal, setShowDesvioModal] = useState(false);

  // Forms states for additions
  const [newActFecha, setNewActFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [newActHora, setNewActHora] = useState(() => new Date().toTimeString().slice(0, 5));
  const [newActTexto, setNewActTexto] = useState("");
  const [newActArea, setNewActArea] = useState("");
  const [newActFoto, setNewActFoto] = useState("");

  const [newDesFecha, setNewDesFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [newDesNumero, setNewDesNumero] = useState("");
  const [newDesArea, setNewDesArea] = useState("");
  const [newDesTipo, setNewDesTipo] = useState("Condición insegura");
  const [newDesResp, setNewDesResp] = useState("");
  const [newDesPrioridad, setNewDesPrioridad] = useState("Moderado");
  const [newDesFechaLimite, setNewDesFechaLimite] = useState("");
  const [newDesDesc, setNewDesDesc] = useState("");
  const [newDesRiesgos, setNewDesRiesgos] = useState("");
  const [newDesSol, setNewDesSol] = useState("");
  const [newDesObs, setNewDesObs] = useState("");
  const [newDesFoto, setNewDesFoto] = useState("");

  // Salud Ocupacional (Salud) states
  const [saludBuscarQuery, setSaludBuscarQuery] = useState("");
  const [saludColabSeleccionado, setSaludColabSeleccionado] = useState<Empleado | null>(null);
  const [showResumenSaludPanel, setShowResumenSaludPanel] = useState(false);
  const [resumenSaludPeriodo, setResumenSaludPeriodo] = useState<"semanal" | "mensual" | "anual" | "todo">("mensual");
  
  // Alarms Modal
  const [showAlarmaModal, setShowAlarmaModal] = useState(false);

  // Lightbox & Solving state
  const [activeLightboxImg, setActiveLightboxImg] = useState<string | null>(null);
  const [solvingDesvioId, setSolvingDesvioId] = useState<number | null>(null);
  const [solvingText, setSolvingText] = useState("");
  const [solvingFoto, setSolvingFoto] = useState("");

  // New Salud Consulta Form
  const [saludFecha, setSaludFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [saludHora, setSaludHora] = useState(() => new Date().toTimeString().slice(0, 5));
  const [saludMedico, setSaludMedico] = useState("");
  const [saludTipo, setSaludTipo] = useState("Consulta médica");
  const [saludPrioridad, setSaludPrioridad] = useState("Media");
  const [saludEstado, setSaludEstado] = useState("Activo");
  const [saludProximo, setSaludProximo] = useState("");
  const [saludReposo, setSaludReposo] = useState("");
  const [saludPA, setSaludPA] = useState("");
  const [saludFC, setSaludFC] = useState("");
  const [saludTemp, setSaludTemp] = useState("");
  const [saludDato, setSaludDato] = useState("");
  const [saludMotivo, setSaludMotivo] = useState("");
  const [saludConducta, setSaludConducta] = useState("");
  const [saludObs, setSaludObs] = useState("");
  const [saludAnamnesis, setSaludAnamnesis] = useState("");
  const [saludExamen, setSaludExamen] = useState("");
  const [saludDiagnostico, setSaludDiagnostico] = useState("");
  const [saludTratamiento, setSaludTratamiento] = useState("");

  // Print targets (render printable view dynamically)
  const [printDesvioTarget, setPrintDesvioTarget] = useState<Desvio | null>(null);
  const [printFichaTarget, setPrintFichaTarget] = useState<SaludRegistro | null>(null);

  // Fetch initial data from fullstack endpoints
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resAct = await fetch("/api/actividades");
      if (resAct.ok) setActividades(await resAct.json());

      const resDes = await fetch("/api/desvios");
      if (resDes.ok) setDesvios(await resDes.json());

      const resSalud = await fetch("/api/salud/registros");
      if (resSalud.ok) setSaludRegistros(await resSalud.json());

      const resEmp = await fetch("/api/empleados");
      if (resEmp.ok) setEmpleados(await resEmp.json());

      const resObs = await fetch("/api/observaciones_dia");
      if (resObs.ok) {
        const body = await resObs.json();
        setObservacionesDia(body.observacionesDia || "");
      }
    } catch (e) {
      console.error("Error fetching data from API:", e);
    }
  };

  // Synchronize Google Sheets / Manual Refresh
  const actualizarDesdeSheets = async () => {
    try {
      const res = await fetch("/api/empleados"); // mock triggering update on file structure
      if (res.ok) {
        await fetchData();
        alert("Sincronización con base de datos del servidor completada.");
      }
    } catch (e) {
      alert("Error al conectar con la base de datos central.");
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = loginUser.trim().toLowerCase();
    const pass = loginPass.trim();
    const found = USUARIOS.find(u => u.usuario === user && u.clave === pass);
    if (found) {
      localStorage.setItem("fc_usuario_activo", JSON.stringify(found));
      setUsuarioActivo(found);
      setModuloActivo("selection");
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("fc_usuario_activo");
    setUsuarioActivo(null);
    setModuloActivo("selection");
  };

  // SBM: Save observacionesDia to backend
  const updateObservacionesDia = async (text: string) => {
    setObservacionesDia(text);
    try {
      await fetch("/api/observaciones_dia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ observacionesDia: text })
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Add / Delete for Actividad
  const handleAddActividad = async () => {
    if (!newActTexto.trim()) {
      alert("Cargue una descripción para la actividad.");
      return;
    }
    const payload = {
      fecha: newActFecha,
      hora: newActHora,
      actividad: newActTexto,
      area: newActArea,
      foto: newActFoto
    };

    try {
      const res = await fetch("/api/actividades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setNewActTexto("");
        setNewActArea("");
        setNewActFoto("");
        setShowActividadModal(false);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteActividad = async (id: number) => {
    if (confirm("¿Eliminar actividad de este registro diario?")) {
      try {
        await fetch(`/api/actividades/${id}`, { method: "DELETE" });
        fetchData();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Generar correlativo para desvíos
  const runGenerarNumeroCorrelativo = () => {
    const año = new Date().getFullYear();
    const correlativo = String(desvios.length + 1).padStart(3, "0");
    return `DS-${año}-${correlativo}`;
  };

  // Add / Delete / Solve for Desvios
  const handleAddDesvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesDesc.trim()) {
      alert("Cargue la descripción del desvío.");
      return;
    }
    const numeroAuto = newDesNumero.trim() !== "" ? newDesNumero.trim() : runGenerarNumeroCorrelativo();
    const payload = {
      numero: numeroAuto,
      fecha: newDesFecha,
      area: newDesArea,
      tipo: newDesTipo,
      resp: newDesResp,
      prioridad: newDesPrioridad,
      fechaLimite: newDesFechaLimite,
      desc: newDesDesc,
      riesgos: newDesRiesgos,
      sol: newDesSol,
      obs: newDesObs,
      foto: newDesFoto,
      estado: "Pendiente",
      resolucion: "",
      fotoResolucion: "",
      fechaResolucion: ""
    };

    try {
      const res = await fetch("/api/desvios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setNewDesNumero("");
        setNewDesArea("");
        setNewDesResp("");
        setNewDesDesc("");
        setNewDesRiesgos("");
        setNewDesSol("");
        setNewDesObs("");
        setNewDesFoto("");
        setNewDesFechaLimite("");
        setShowDesvioModal(false);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleResolverDesvio = (id: number) => {
    setSolvingDesvioId(id);
    setSolvingText("");
    setSolvingFoto("");
  };

  const submitResolverDesvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solvingText.trim()) {
      alert("Por favor describa la resolución.");
      return;
    }
    try {
      const res = await fetch(`/api/desvios/${solvingDesvioId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          estado: "Solucionado",
          resolucion: solvingText,
          fotoResolucion: solvingFoto,
          fechaResolucion: new Date().toISOString().slice(0, 10)
        })
      });
      if (res.ok) {
        setSolvingDesvioId(null);
        setSolvingText("");
        setSolvingFoto("");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubirFotoResolucion = async (id: number, file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      try {
        await fetch(`/api/desvios/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fotoResolucion: base64 })
        });
        fetchData();
      } catch (err) {
        console.error(err);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteDesvio = async (id: number) => {
    if (confirm("¿Eliminar este desvío permanentemente?")) {
      try {
        await fetch(`/api/desvios/${id}`, { method: "DELETE" });
        fetchData();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Add / Close/Delete for Salud Registros
  const handleAddSaludRegistro = async () => {
    if (!saludColabSeleccionado) {
      alert("Seleccione un colaborador antes de guardar.");
      return;
    }
    if (!saludMedico) {
      alert("Seleccione el profesional de salud que asiste.");
      return;
    }
    const esMedico = saludMedico.toLowerCase().startsWith("dr.");
    const payload = {
      tipoRegistro: esMedico ? "Ficha médica ocupacional" : "Seguimiento de salud ocupacional",
      rolProfesional: esMedico ? "Médico" : "Enfermería",
      legajo: saludColabSeleccionado.legajo,
      colaborador: `${saludColabSeleccionado.nombre} ${saludColabSeleccionado.apellido}`,
      cedula: saludColabSeleccionado.cedula,
      sector: saludColabSeleccionado.sector,
      fechaIngreso: saludColabSeleccionado.fechaIngreso,
      fecha: saludFecha,
      hora: saludHora,
      medico: saludMedico,
      tipo: saludTipo,
      prioridad: saludPrioridad,
      estado: saludEstado,
      proximo: saludProximo,
      reposo: saludReposo,
      pa: saludPA,
      fc: saludFC,
      temp: saludTemp,
      dato: saludDato,
      motivo: saludMotivo,
      anamnesis: saludAnamnesis,
      examen: saludExamen,
      diagnostico: saludDiagnostico,
      tratamiento: saludTratamiento,
      conducta: saludConducta,
      obs: saludObs
    };

    try {
      const res = await fetch("/api/salud/registros", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const savedDoc = await res.json();
        setSaludReposo("");
        setSaludPA("");
        setSaludFC("");
        setSaludTemp("");
        setSaludDato("");
        setSaludMotivo("");
        setSaludConducta("");
        setSaludObs("");
        setSaludAnamnesis("");
        setSaludExamen("");
        setSaludDiagnostico("");
        setSaludTratamiento("");
        fetchData();
        if (confirm("Registro guardado con éxito. ¿Desea imprimir/guardar el PDF de este registro ahora?")) {
          imprimirFichaMedica(savedDoc);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCerrarSaludRegistro = async (id: number) => {
    if (confirm("¿Cerrar el seguimiento clínico obligatorio de este colaborador?")) {
      try {
        const res = await fetch(`/api/salud/registros/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: "Cerrado" })
        });
        if (res.ok) {
          fetchData();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleDeleteSaludRegistro = async (id: number) => {
    if (confirm("¿Eliminar este registro de salud de forma permanente?")) {
      try {
        await fetch(`/api/salud/registros/${id}`, { method: "DELETE" });
        fetchData();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const resetBaseDatos = async () => {
    if (confirm("ATENCIÓN: ¿Seguro que desea limpiar el historial local de actividades, desvíos y registros médicos ocupacionales del servidor?")) {
      try {
        const res = await fetch("/api/config/reset", { method: "POST" });
        if (res.ok) {
          fetchData();
          alert("Base de datos limpia.");
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Print helper dispatchers
  const imprimirFormatoDesvio = (d: Desvio) => {
    setPrintDesvioTarget(d);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const imprimirFichaMedica = (r: SaludRegistro) => {
    setPrintFichaTarget(r);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  // Filter lists based on states
  const filteredActividades = actividades.filter(a => a.fecha === fechaGlobal);
  const filteredDesvios = desvios.filter(d => {
    const isSameDate = d.fecha === fechaGlobal;
    if (filtroDesvios === "todos") return isSameDate;
    return isSameDate && d.estado === filtroDesvios;
  });

  // Active alarms finder (Health followups with Priority "Alta" or deadline of today)
  const listAlarmaSeguimiento = saludRegistros.filter(r => r.prioridad === "Alta" && r.estado === "Activo");

  // Filter Salud buscados list
  const filterEmpleadosBusqueda = empleados.filter(e => {
    const normalizeSearch = saludBuscarQuery.toLowerCase().trim();
    if (!normalizeSearch) return true;
    return (
      e.nombre.toLowerCase().includes(normalizeSearch) ||
      e.apellido.toLowerCase().includes(normalizeSearch) ||
      e.legajo.includes(normalizeSearch) ||
      e.cedula.includes(normalizeSearch)
    );
  });

  // Calculate totals stats for Salud KPIs
  const totalSaludActivos = saludRegistros.filter(r => r.estado === "Activo").length;
  const totalSaludAlta = saludRegistros.filter(r => r.prioridad === "Alta" && r.estado === "Activo").length;
  const mesActual = new Date().toISOString().slice(0, 7);
  const totalSaludMes = saludRegistros.filter(r => r.fecha.startsWith(mesActual)).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans print:bg-white print:text-black">
      {/* 1. Login View */}
      {!usuarioActivo && (
        <div className="fixed inset-0 bg-gradient-to-br from-red-700 via-red-800 to-amber-900 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border-t-8 border-red-600 text-center flex flex-col items-center">
            <div className="mb-4 max-w-[200px]">
              <img src="/frigochaco_logo.png" alt="Frigochaco Logo" className="h-12 object-contain mx-auto" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            </div>
            <h2 className="text-xl font-black tracking-tight text-red-700">CONTROL SSO Y SALUD</h2>
            <p className="text-slate-500 mb-6 text-xs mt-1">Ingrese su usuario y contraseña para continuar con el control</p>
            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Usuario</label>
                <input
                  type="text"
                  value={loginUser}
                  onChange={e => setLoginUser(e.target.value)}
                  placeholder="arnold"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Contraseña</label>
                <input
                  type="password"
                  value={loginPass}
                  onChange={e => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transform active:scale-95 transition">
                CONFIRMAR E INGRESAR
              </button>
            </form>
            {loginError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-semibold">
                Credenciales incorrectas. Verifique por favor.
              </div>
            )}
            <p className="text-slate-400 text-xs mt-6">Acceso resguardado. Frigochaco Seguridad y Salud Ocupacional.</p>
          </div>
        </div>
      )}

      {/* 2. Module Selection View */}
      {usuarioActivo && moduloActivo === "selection" && (
        <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-red-950 to-slate-900 z-40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-3xl w-full shadow-2xl border-t-8 border-red-600 text-center flex flex-col items-center">
            <div className="mb-4 max-w-[240px]">
              <img src="/frigochaco_logo.png" alt="Frigochaco Logo" className="h-14 object-contain mx-auto" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            </div>
            <h1 className="text-2xl font-black text-red-700 tracking-tight mb-1">PROGRAMA DE SSO Y SALUD</h1>
            <p className="text-slate-500 mb-8 text-xs">Seleccione el módulo de trabajo para el usuario: <span className="font-bold text-red-700">{usuarioActivo.nombre}</span></p>
            <div className="grid md:grid-cols-2 gap-6 mb-8 text-left">
              <button
                onClick={() => setModuloActivo("seguridad")}
                className="group border-2 border-red-600 p-6 rounded-xl hover:bg-red-50 transform hover:-translate-y-1 transition duration-200"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="p-3 bg-red-100 rounded-lg text-red-700 group-hover:bg-red-200"><Shield className="w-6 h-6" /></span>
                  <h3 className="font-bold text-lg text-red-800">1. MÓDULO DE SEGURIDAD (SSO)</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">Registro de actividades de planta, control de desvíos, actos inseguros, generación de informes inmediatos y reportes.</p>
              </button>

              <button
                onClick={() => setModuloActivo("salud")}
                className="group border-2 border-green-600 p-6 rounded-xl hover:bg-green-50 transform hover:-translate-y-1 transition duration-200"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="p-3 bg-green-100 rounded-lg text-green-700 group-hover:bg-green-200"><Heart className="w-6 h-6" /></span>
                  <h3 className="font-bold text-lg text-green-800">2. MÓDULO DE SALUD OCUPACIONAL</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">Ficha médica digital integrada, diagnóstico corporativo, control diario de signos vitales (presión, glucosa) y emisión de recetas/comprobantes.</p>
              </button>
            </div>
            <button onClick={handleLogout} className="text-sm font-semibold text-slate-400 hover:text-red-700 flex items-center gap-2 mx-auto">
              <LogOut className="w-4 h-4" /> Cerrar Sesión Activa
            </button>
          </div>
        </div>
      )}

      {/* Main navigation layouts */}
      {usuarioActivo && moduloActivo !== "selection" && (
        <div>
          {/* Active Alarms Bar for Active Health Followups */}
          {listAlarmaSeguimiento.length > 0 && (
            <div className="bg-amber-600 text-white px-4 py-2 font-semibold text-xs md:text-sm flex justify-between items-center z-50 print:hidden animate-pulse">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-100" />
                <span>ALARMA DE SALUD: {listAlarmaSeguimiento.length} colaborador/es con seguimiento médico obligatorio de ALTA prioridad</span>
              </div>
              <button onClick={() => setShowAlarmaModal(true)} className="underline font-bold hover:text-amber-100 transition">
                Ver Listado
              </button>
            </div>
          )}

          {/* Module 1: SEGURIDAD (SSO) */}
          {moduloActivo === "seguridad" && (
            <div className="pb-16 print:hidden">
              <header className="bg-white border-b border-slate-200 p-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4 print:hidden shadow-sm">
                <div className="flex items-center gap-3">
                  <img src="/frigochaco_logo.png" alt="Frigochaco Logo" className="h-10 object-contain max-w-[160px]" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  <div className="h-8 w-[1px] bg-slate-200 hidden md:block"></div>
                  <div className="w-10 h-10 bg-red-50 rounded-lg overflow-hidden flex items-center justify-center border border-red-100 shadow-sm">
                    <img src="/seguridad_logo.png" alt="SSO Badge" className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.src = "/seguridad_logo.png"; }} />
                  </div>
                  <div>
                    <h1 className="text-lg font-black tracking-tight text-red-700 leading-none">REGISTRO SSO</h1>
                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">Seguridad y Medio Ambiente</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-lg text-sm">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <span className="font-semibold text-slate-700">Día de control:</span>
                    <input
                      type="date"
                      value={fechaGlobal}
                      onChange={e => setFechaGlobal(e.target.value)}
                      className="bg-transparent font-bold text-red-700 outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-lg text-sm">
                    <User className="w-4 h-4 text-slate-500" />
                    <span className="font-semibold text-slate-700">{usuarioActivo.nombre}</span>
                  </div>

                  <button onClick={() => setModuloActivo("selection")} className="text-xs font-bold text-slate-500 hover:text-red-700 transition">
                    Cambiar Módulo
                  </button>
                  <button onClick={handleLogout} className="p-2 bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg transition" title="Salir">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </header>

              <div className="max-w-7xl mx-auto p-4 md:p-8 grid md:grid-cols-4 gap-8">
                {/* Lateral Sidebar Menu */}
                <div className="md:col-span-1 space-y-2 print:hidden">
                  <button
                    onClick={() => setSeguridadPage("inicio")}
                    className={`w-full py-2.5 px-4 font-bold text-sm rounded-lg flex items-center gap-3 transition ${seguridadPage === "inicio" ? "bg-red-600 text-white shadow" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"}`}
                  >
                    <Home className="w-4 h-4" /> Inicio General
                  </button>
                  <button
                    onClick={() => setSeguridadPage("actividades")}
                    className={`w-full py-2.5 px-4 font-bold text-sm rounded-lg flex items-center gap-3 transition ${seguridadPage === "actividades" ? "bg-red-600 text-white shadow" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"}`}
                  >
                    <FileText className="w-4 h-4" /> Actividades Diarias
                  </button>
                  <button
                    onClick={() => setSeguridadPage("desvios")}
                    className={`w-full py-2.5 px-4 font-bold text-sm rounded-lg flex items-center gap-3 transition ${seguridadPage === "desvios" ? "bg-red-600 text-white shadow" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"}`}
                  >
                    <AlertTriangle className="w-4 h-4" /> Desvíos de Seguridad
                  </button>
                  <button
                    onClick={() => setSeguridadPage("config")}
                    className={`w-full py-2.5 px-4 font-bold text-sm rounded-lg flex items-center gap-3 transition ${seguridadPage === "config" ? "bg-red-600 text-white shadow" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"}`}
                  >
                    <Settings className="w-4 h-4" /> Configuración Central
                  </button>
                </div>

                {/* Subpage content rendering */}
                <div className="md:col-span-3 space-y-6">
                  {seguridadPage === "inicio" && (
                    <div className="space-y-6">
                      {/* Activities layout */}
                      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                        <div className="flex justify-between items-center mb-4">
                          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2"><FileText className="w-5 h-5 text-red-600" /> Registro de Actividades Diarias</h2>
                          <button onClick={() => setShowActividadModal(true)} className="py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow">
                            <Plus className="w-4 h-4" /> Agregar Actividad
                          </button>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-sm">
                            <thead>
                              <tr className="border-b bg-slate-50 text-slate-500 font-semibold uppercase text-xs">
                                <th className="p-3">Hora</th>
                                <th className="p-3">Actividad Realizada</th>
                                <th className="p-3">Área / Sector</th>
                                <th className="p-3 text-right"></th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredActividades.length === 0 ? (
                                <tr>
                                  <td colSpan={4} className="p-4 text-center text-slate-400">Sin actividades registradas para esta jornada.</td>
                                </tr>
                              ) : (
                                filteredActividades.map(act => (
                                  <tr key={act.id} className="border-b hover:bg-slate-50 animate-fade-in">
                                    <td className="p-3 font-semibold text-red-600 vertical-align-top">{act.hora}</td>
                                    <td className="p-3">
                                      <div className="whitespace-pre-wrap font-medium">{act.actividad}</div>
                                      {act.foto && (
                                        <div className="mt-2 flex items-center gap-2">
                                          <div 
                                            className="relative group cursor-zoom-in w-12 h-12 rounded-lg overflow-hidden border border-slate-200 shadow-sm flex-shrink-0"
                                            onClick={() => setActiveLightboxImg(act.foto)}
                                          >
                                            <img src={act.foto} alt="Evidencia Actividad" className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                              <span className="text-[8px] text-white font-bold bg-black/75 px-1 rounded">Ver</span>
                                            </div>
                                          </div>
                                          <span className="text-[10px] text-slate-400 font-semibold uppercase font-mono">Foto de Evidencia</span>
                                        </div>
                                      )}
                                    </td>
                                    <td className="p-3 font-medium text-slate-600">{act.area || "-"}</td>
                                    <td className="p-3 text-right">
                                      <button onClick={() => handleDeleteActividad(act.id)} className="text-slate-400 hover:text-red-600 transition" title="Eliminar">
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>

                        <div className="mt-8 border-t pt-4">
                          <label className="block text-sm font-bold text-slate-700 mb-2">Comentarios generales de la jornada</label>
                          <textarea
                            value={observacionesDia}
                            onChange={(e) => updateObservacionesDia(e.target.value)}
                            placeholder="Ej. Jornada finalizada sin novedades, todo en orden..."
                            className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 h-24"
                          />
                        </div>
                      </div>

                      {/* Deviations layout */}
                      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                        <div className="flex justify-between items-center mb-6">
                          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-600" /> Desvíos Detectados</h2>
                          <button onClick={() => {
                            setNewDesNumero(runGenerarNumeroCorrelativo());
                            setShowDesvioModal(true);
                          }} className="py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow">
                            <Plus className="w-4 h-4" /> Registrar Desvío
                          </button>
                        </div>

                        <div className="flex gap-2 mb-4 text-xs font-semibold">
                          <button onClick={() => setFiltroDesvios("todos")} className={`px-3 py-1.5 rounded-full transition ${filtroDesvios === "todos" ? "bg-red-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                            Todos ({desvios.filter(d => d.fecha === fechaGlobal).length})
                          </button>
                          <button onClick={() => setFiltroDesvios("Pendiente")} className={`px-3 py-1.5 rounded-full transition ${filtroDesvios === "Pendiente" ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                            Pendientes ({desvios.filter(d => d.fecha === fechaGlobal && d.estado === "Pendiente").length})
                          </button>
                          <button onClick={() => setFiltroDesvios("Solucionado")} className={`px-3 py-1.5 rounded-full transition ${filtroDesvios === "Solucionado" ? "bg-green-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                            Solucionados ({desvios.filter(d => d.fecha === fechaGlobal && d.estado === "Solucionado").length})
                          </button>
                        </div>

                        <div className="space-y-4">
                          {filteredDesvios.length === 0 ? (
                            <p className="text-slate-400 text-sm text-center py-4">No se han registrado desvíos en esta categoría para la fecha.</p>
                          ) : (
                            filteredDesvios.map(des => (
                              <div key={des.id} className={`border p-4 rounded-xl flex flex-col md:flex-row gap-4 justify-between items-start transition ${des.estado === "Solucionado" ? "border-green-200 bg-green-50/30" : "border-slate-200"}`}>
                                <div className="space-y-2 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-extrabold text-red-700 text-sm">{des.numero}</span>
                                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${des.estado === "Solucionado" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                                      {des.estado}
                                    </span>
                                    <span className="text-slate-400 text-xs">| Vence: {des.fechaLimite || "-"}</span>
                                  </div>
                                  <p className="text-sm font-semibold">{des.desc}</p>
                                  <div className="text-xs text-slate-500 space-y-1">
                                    <div><b>Acción correctiva:</b> {des.sol}</div>
                                    <div><b>Responsable:</b> {des.resp}</div>
                                    {des.resolucion && <div><b>Resolución:</b> <span className="text-green-700 font-medium">{des.resolucion}</span></div>}
                                  </div>
                                  
                                  {/* Section of images with titles */}
                                  <div className="flex flex-wrap gap-4 mt-3">
                                    {des.foto && (
                                      <div className="space-y-1">
                                        <span className="block text-[10px] uppercase font-bold text-slate-500">Foto Evidencia Inicial</span>
                                        <div 
                                          className="relative group cursor-zoom-in w-24 h-24 rounded-lg overflow-hidden border border-slate-200 shadow-sm"
                                          onClick={() => setActiveLightboxImg(des.foto)}
                                        >
                                          <img src={des.foto} alt="Evidencia Inicial" className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-[10px] text-white font-bold bg-black/60 px-2 py-1 rounded">Ver foto</span>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                    {des.fotoResolucion && (
                                      <div className="space-y-1">
                                        <span className="block text-[10px] uppercase font-bold text-green-600">Foto Prueba Solución</span>
                                        <div 
                                          className="relative group cursor-zoom-in w-24 h-24 rounded-lg overflow-hidden border border-green-200 shadow-sm"
                                          onClick={() => setActiveLightboxImg(des.fotoResolucion)}
                                        >
                                          <img src={des.fotoResolucion} alt="Prueba Solució" className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                          <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-[10px] text-white font-bold bg-green-900/80 px-2 py-1 rounded">Ver foto</span>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="flex md:flex-col gap-2 w-full md:w-auto">
                                  {des.estado === "Pendiente" && (
                                    <button onClick={() => handleResolverDesvio(des.id)} className="flex-1 py-1.5 px-3 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold transition">
                                      Definir Solución
                                    </button>
                                  )}
                                  <button onClick={() => imprimirFormatoDesvio(des)} className="flex-1 py-1.5 px-3 border border-slate-300 hover:bg-slate-100 rounded-lg text-xs font-semibold text-slate-600 flex items-center justify-center gap-1.5">
                                    <Printer className="w-3.5 h-3.5" /> PDF
                                  </button>
                                  <button onClick={() => handleDeleteDesvio(des.id)} className="py-1.5 px-3 text-xs font-semibold text-slate-400 hover:text-red-600 self-center">
                                    Eliminar
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {seguridadPage === "actividades" && (
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-red-600" /> Historial de Actividades (Todas las fechas)</h2>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm border-collapse">
                          <thead>
                            <tr className="border-b bg-slate-50 text-slate-500 font-semibold uppercase text-xs">
                              <th className="p-3">Fecha</th>
                              <th className="p-3">Hora</th>
                              <th className="p-3">Detalle</th>
                              <th className="p-3">Área</th>
                              <th className="p-3"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {actividades.map(act => (
                              <tr key={act.id} className="border-b hover:bg-slate-50">
                                <td className="p-3 text-xs font-bold text-slate-600">{act.fecha}</td>
                                <td className="p-3 font-semibold text-red-600">{act.hora}</td>
                                <td className="p-3">
                                  <div className="whitespace-pre-wrap font-medium">{act.actividad}</div>
                                  {act.foto && (
                                    <div className="mt-2 flex items-center gap-2">
                                      <div 
                                        className="relative group cursor-zoom-in w-12 h-12 rounded-lg overflow-hidden border border-slate-200 shadow-sm flex-shrink-0"
                                        onClick={() => setActiveLightboxImg(act.foto)}
                                      >
                                        <img src={act.foto} alt="Evidencia Actividad" className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                          <span className="text-[8px] text-white font-bold bg-black/75 px-1 rounded">Ver</span>
                                        </div>
                                      </div>
                                      <span className="text-[10px] text-slate-400 font-semibold uppercase font-mono">Foto de Evidencia</span>
                                    </div>
                                  )}
                                </td>
                                <td className="p-3 text-slate-500 font-medium">{act.area}</td>
                                <td className="p-3 text-right">
                                  <button onClick={() => handleDeleteActividad(act.id)} className="text-slate-400 hover:text-red-500">
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {seguridadPage === "desvios" && (
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-600" /> Historial Completo de Desvíos</h2>
                      <div className="space-y-4">
                        {desvios.map(des => (
                          <div key={des.id} className="border p-4 rounded-xl flex justify-between items-start gap-4">
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                <span>{des.fecha}</span>
                                <span>| {des.numero}</span>
                                <span className={`px-2 py-0.5 rounded-full ${des.estado === "Solucionado" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{des.estado}</span>
                              </div>
                              <p className="text-sm font-bold text-slate-800">{des.desc}</p>
                              <div className="text-xs text-slate-600 leading-relaxed">
                                <div><b>Riesgos:</b> {des.riesgos}</div>
                                <div><b>Acción:</b> {des.sol}</div>
                                {des.resolucion && <div><b>Resolución:</b> <span className="font-semibold text-green-700">{des.resolucion}</span></div>}
                              </div>

                              {/* Section of images with titles */}
                              <div className="flex flex-wrap gap-4 mt-3">
                                {des.foto && (
                                  <div className="space-y-1">
                                    <span className="block text-[10px] uppercase font-bold text-slate-500">Foto Evidencia Inicial</span>
                                    <div 
                                      className="relative group cursor-zoom-in w-20 h-20 rounded-lg overflow-hidden border border-slate-200 shadow-sm"
                                      onClick={() => setActiveLightboxImg(des.foto)}
                                    >
                                      <img src={des.foto} alt="Evidencia Inicial" className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <span className="text-[10px] text-white font-bold bg-black/60 px-1.5 py-0.5 rounded">Ver</span>
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {des.fotoResolucion && (
                                  <div className="space-y-1">
                                    <span className="block text-[10px] uppercase font-bold text-green-600">Foto Prueba Solución</span>
                                    <div 
                                      className="relative group cursor-zoom-in w-20 h-20 rounded-lg overflow-hidden border border-green-200 shadow-sm"
                                      onClick={() => setActiveLightboxImg(des.fotoResolucion)}
                                    >
                                      <img src={des.fotoResolucion} alt="Prueba Solució" className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                      <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <span className="text-[10px] text-white font-bold bg-green-900/80 px-1.5 py-0.5 rounded">Ver</span>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                            <button onClick={() => imprimirFormatoDesvio(des)} className="py-1.5 px-3 border rounded-lg text-xs font-bold hover:bg-slate-100 flex items-center gap-1">
                              <Printer className="w-3.5 h-3.5" /> Ficha PDF
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {seguridadPage === "config" && (
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-6">
                      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Settings className="w-5 h-5 text-red-600" /> Configuración General y Datos</h2>
                      
                      <div className="p-4 bg-slate-50 rounded-xl border">
                        <h4 className="font-bold text-sm mb-2 text-slate-700">Mantenimiento de Datos locales</h4>
                        <p className="text-xs text-slate-500 mb-4">Puede reiniciar la base de datos de actividades y desvíos de seguridad del servidor a un estado en blanco para iniciar un nuevo año fiscal.</p>
                        <button onClick={resetBaseDatos} className="py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition shadow">
                          RESETEAR BASE DE DATOS LOCAL
                        </button>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl border">
                        <h4 className="font-bold text-sm mb-2 text-slate-700">Actualizar Listas de Colaboradores</h4>
                        <p className="text-xs text-slate-500 mb-4">Traiga la última información registrada y valide su conectividad para móviles o terminales externos.</p>
                        <button onClick={actualizarDesdeSheets} className="py-2 px-4 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition shadow flex items-center gap-1.5">
                          <RefreshCw className="w-4 h-4 animate-spin" /> SINCRONIZAR Y ACTUALIZAR AHORA
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Module 2: HEALTH / SALUD OCUPACIONAL */}
          {moduloActivo === "salud" && (
            <div className="pb-16 print:hidden">
              <header className="bg-white border-b border-slate-200 p-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4 print:hidden shadow-sm">
                <div className="flex items-center gap-3">
                  <img src="/frigochaco_logo.png" alt="Frigochaco Logo" className="h-10 object-contain max-w-[160px]" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  <div className="h-8 w-[1px] bg-slate-200 hidden md:block"></div>
                  <div className="w-10 h-10 bg-green-50 rounded-lg overflow-hidden flex items-center justify-center border border-green-100 shadow-sm">
                    <img src="/seguridad_logo.png" alt="SSO Badge" className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.src = "/seguridad_logo.png"; }} />
                  </div>
                  <div>
                    <h1 className="text-lg font-black tracking-tight text-green-700 leading-none">SALUD OCUPACIONAL</h1>
                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">Atenciones Clínicas y Fichas Médicas</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button onClick={() => setShowResumenSaludPanel(true)} className="py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" /> Resumen de Casos (Semanal/Anual)
                  </button>
                  <button onClick={() => setModuloActivo("selection")} className="text-xs font-bold text-slate-500 hover:text-green-700 transition">
                    Cambiar Módulo
                  </button>
                  <button onClick={handleLogout} className="p-2 bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg transition" title="Salir">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </header>

              <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
                {/* Statistics Cards KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:hidden">
                  <div className="bg-white border p-4 rounded-xl shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase">Colaboradores</div>
                    <div className="text-2xl font-extrabold text-green-700 mt-1">{empleados.length}</div>
                  </div>
                  <div className="bg-white border p-4 rounded-xl shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase">Seguimientos Activos</div>
                    <div className="text-2xl font-extrabold text-green-700 mt-1">{totalSaludActivos}</div>
                  </div>
                  <div className="bg-white border p-4 rounded-xl shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase">Prioridad Alta</div>
                    <div className="text-2xl font-extrabold text-red-600 mt-1">{totalSaludAlta}</div>
                  </div>
                  <div className="bg-white border p-4 rounded-xl shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase">Atenciones del Mes</div>
                    <div className="text-2xl font-extrabold text-green-700 mt-1">{totalSaludMes}</div>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  {/* Left Column: Search & active list */}
                  <div className="md:col-span-1 space-y-6 print:hidden">
                    <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
                      <h3 className="font-bold text-slate-700 flex items-center gap-2"><Search className="w-4 h-4 text-green-700" /> Buscar Colaborador</h3>
                      <input
                        type="text"
                        value={saludBuscarQuery}
                        onChange={e => setSaludBuscarQuery(e.target.value)}
                        placeholder="Ingrese legajo, nombre, apellido..."
                        className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
                      />
                      <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                        {filterEmpleadosBusqueda.slice(0, 30).map((emp, idx) => (
                          <button
                            key={`${emp.legajo}-${emp.cedula}-${emp.sector}-${idx}`}
                            onClick={() => {
                              setSaludColabSeleccionado(emp);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className={`w-full text-left p-3 rounded-lg border text-xs transition card-person ${saludColabSeleccionado?.legajo === emp.legajo && saludColabSeleccionado?.cedula === emp.cedula ? "border-green-600 bg-green-50" : "bg-white hover:bg-slate-50"}`}
                          >
                            <div className="font-bold text-slate-800">{emp.legajo} - {emp.nombre} {emp.apellido}</div>
                            <div className="text-slate-400">CI: {emp.cedula} | Sector: {emp.sector}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border shadow-sm">
                      <h3 className="font-bold text-slate-700 mb-4">📌 Tratamientos / Seguimientos Activos</h3>
                      <div className="space-y-3">
                        {saludRegistros.filter(r => r.estado === "Activo").slice(0, 10).map(r => (
                          <div key={r.id} className="border-l-4 border-green-600 p-3 bg-slate-50 rounded-r-lg text-xs space-y-1">
                            <div className="font-bold text-slate-800">{r.colaborador}</div>
                            <div><b>Control:</b> {r.proximo || "No especificado"}</div>
                            <div><b>Motivo:</b> <span className="text-slate-600 font-medium">{r.motivo.slice(0, 60)}...</span></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: active medical files and consult creation */}
                  <div className="md:col-span-2 space-y-6">
                    {/* Collaborative view of selected employee */}
                    <div className="bg-white p-6 rounded-2xl border shadow-sm">
                      <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">👤 Ficha del Colaborador Seleccionado</h3>
                      {saludColabSeleccionado ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                            <div className="bg-slate-50 p-2.5 rounded-lg border">
                              <div className="text-slate-400 font-semibold uppercase">Legajo</div>
                              <div className="font-bold text-sm text-slate-800">{saludColabSeleccionado.legajo}</div>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-lg border">
                              <div className="text-slate-400 font-semibold uppercase">CI N°</div>
                              <div className="font-bold text-sm text-slate-800">{saludColabSeleccionado.cedula}</div>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-lg border col-span-2 md:col-span-1">
                              <div className="text-slate-400 font-semibold uppercase">Sector</div>
                              <div className="font-bold text-sm text-slate-800">{saludColabSeleccionado.sector}</div>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-lg border">
                              <div className="text-slate-400 font-semibold uppercase">Nombre</div>
                              <div className="font-bold text-sm text-slate-800">{saludColabSeleccionado.nombre}</div>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-lg border">
                              <div className="text-slate-400 font-semibold uppercase">Apellido</div>
                              <div className="font-bold text-sm text-slate-800">{saludColabSeleccionado.apellido}</div>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-lg border">
                              <div className="text-slate-400 font-semibold uppercase">Ingreso</div>
                              <div className="font-bold text-sm text-slate-800">{saludColabSeleccionado.fechaIngreso}</div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-400 text-sm py-4">Utilice el cuadro de búsqueda lateral para seleccionar el legajo del colaborador que desea evaluar.</p>
                      )}
                    </div>

                    {/* New Consult clinical assessment form */}
                    {saludColabSeleccionado && (
                      <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-6">
                        <div className="border-b pb-4">
                          <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">🩺 Registrar Consulta Médica / Seguimiento Ocupacional</h3>
                          <p className="text-xs text-slate-500 mt-1">Garantiza el correcto registro clínico. Si se selecciona Médico, se habilita la sección de Diagnóstico de Historia Clínica completa.</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 text-xs">
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Fecha</label>
                            <input type="date" value={saludFecha} onChange={e => setSaludFecha(e.target.value)} className="w-full border p-2 rounded-lg focus:ring-1 focus:ring-green-500" />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Hora</label>
                            <input type="time" value={saludHora} onChange={e => setSaludHora(e.target.value)} className="w-full border p-2 rounded-lg focus:ring-1 focus:ring-green-500" />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Profesional Actuante</label>
                            <select value={saludMedico} onChange={e => setSaludMedico(e.target.value)} className="w-full border p-2 rounded-lg focus:ring-1 focus:ring-green-500">
                              <option value="">Seleccione profesional</option>
                              {PROFESIONALES_SALUD.map(p => (
                                <option key={p.nombre} value={p.nombre}>{p.nombre} ({p.cargo})</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Tipo de Servicio</label>
                            <select value={saludTipo} onChange={e => setSaludTipo(e.target.value)} className="w-full border p-2 rounded-lg focus:ring-1 focus:ring-green-500">
                              <option>Consulta médica</option>
                              <option>Accidente laboral</option>
                              <option>Presión arterial alta</option>
                              <option>Herida / curación</option>
                              <option>Enfermedad de base</option>
                              <option>Control médico</option>
                              <option>Glicemia alterada</option>
                              <option>Reposo / certificado</option>
                              <option>Otro</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Prioridad</label>
                            <select value={saludPrioridad} onChange={e => setSaludPrioridad(e.target.value)} className="w-full border p-2 rounded-lg focus:ring-1 focus:ring-green-500">
                              <option>Alta</option>
                              <option>Media</option>
                              <option>Baja</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Estado Médico</label>
                            <select value={saludEstado} onChange={e => setSaludEstado(e.target.value)} className="w-full border p-2 rounded-lg focus:ring-1 focus:ring-green-500">
                              <option>Activo</option>
                              <option>En observación</option>
                              <option>Cerrado</option>
                            </select>
                          </div>
                        </div>

                        <div className="border bg-slate-50 p-4 rounded-xl space-y-4">
                          <h4 className="font-extrabold text-xs text-green-800 uppercase tracking-wider">Signos Vitales</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                            <div>
                              <label className="block text-slate-600 mb-1">Pre. Arterial (mmHg)</label>
                              <input type="text" placeholder="120/80" value={saludPA} onChange={e => setSaludPA(e.target.value)} className="w-full border bg-white p-2 rounded-lg" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-1">F.C (lpm)</label>
                              <input type="text" placeholder="72" value={saludFC} onChange={e => setSaludFC(e.target.value)} className="w-full border bg-white p-2 rounded-lg" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-1">Temp. (°C)</label>
                              <input type="text" placeholder="36.5" value={saludTemp} onChange={e => setSaludTemp(e.target.value)} className="w-full border bg-white p-2 rounded-lg" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-1">Glicemia / SpO2</label>
                              <input type="text" placeholder="98% / 110" value={saludDato} onChange={e => setSaludDato(e.target.value)} className="w-full border bg-white p-2 rounded-lg" />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3 text-xs">
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Motivo / Diagnóstico presuntivo</label>
                            <textarea value={saludMotivo} onChange={e => setSaludMotivo(e.target.value)} placeholder="Ej. Dolor persistente de garganta con decaimiento general..." className="w-full border p-2 rounded-lg h-20" />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Conducta / Prescripción / Indicación de cuidado</label>
                            <textarea value={saludConducta} onChange={e => setSaludConducta(e.target.value)} placeholder="Ej. Reposo por 24 horas, controles diarios..." className="w-full border p-2 rounded-lg h-20" />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Próximo Control Médico (Opcional)</label>
                            <input type="date" value={saludProximo} onChange={e => setSaludProximo(e.target.value)} className="w-full md:w-1/2 border p-2 rounded-lg text-sm" />
                          </div>
                        </div>

                        {/* Extended fields shown only if Dr. (medical) is selected */}
                        {saludMedico.toLowerCase().startsWith("dr.") && (
                          <div className="bg-red-50/20 border border-red-100 p-4 rounded-xl space-y-4 text-xs">
                            <h4 className="font-extrabold text-xs text-red-800 uppercase tracking-wider">HISTORIA CLÍNICA (SÓLO DOCTOR)</h4>
                            <div>
                              <label className="block text-slate-600 mb-1">Enfermedad Actual / Anamnesis</label>
                              <textarea value={saludAnamnesis} onChange={e => setSaludAnamnesis(e.target.value)} className="w-full border bg-white p-2 rounded-lg h-16" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-1">Examen Físico</label>
                              <textarea value={saludExamen} onChange={e => setSaludExamen(e.target.value)} className="w-full border bg-white p-2 rounded-lg h-16" />
                            </div>
                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-slate-600 mb-1">Impresión Diagnóstica Definitiva</label>
                                <input type="text" value={saludDiagnostico} onChange={e => setSaludDiagnostico(e.target.value)} className="w-full border bg-white p-2 rounded-lg" />
                              </div>
                              <div>
                                <label className="block text-slate-600 mb-1">Tratamiento Farmacológico / Procedimientos</label>
                                <input type="text" value={saludTratamiento} onChange={e => setSaludTratamiento(e.target.value)} className="w-full border bg-white p-2 rounded-lg" />
                              </div>
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-1">Reposo Indicado (Días/Horas si aplica)</label>
                              <input type="text" placeholder="Ej. 24 hs sanitarias" value={saludReposo} onChange={e => setSaludReposo(e.target.value)} className="w-full border bg-white p-2 rounded-lg" />
                            </div>
                          </div>
                        )}

                        <button onClick={handleAddSaludRegistro} className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition transform active:scale-95 shadow">
                           GUARDAR REGISTRO CLÍNICO COMPLETADO
                        </button>
                      </div>
                    )}

                    {/* Historical logs list */}
                    {saludColabSeleccionado && (
                      <div className="bg-white p-6 rounded-2xl border shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4">📖 Historial Clínico del Colaborador</h3>
                        <div className="space-y-4">
                          {saludRegistros.filter(r => r.legajo === saludColabSeleccionado.legajo).length === 0 ? (
                            <p className="text-slate-400 text-sm">No existen consultas o seguimientos cargados previamente para este colaborador.</p>
                          ) : (
                            saludRegistros.filter(r => r.legajo === saludColabSeleccionado.legajo).map(r => (
                              <div key={r.id} className="border p-4 rounded-xl space-y-2 text-xs">
                                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                                  <span><b>Fecha:</b> {r.fecha} {r.hora}</span>
                                  <span><b>Atendido por:</b> {r.medico}</span>
                                  <span className={`px-2 py-0.5 rounded-full font-bold ${r.estado === "Cerrado" ? "bg-slate-200 text-slate-600" : "bg-green-100 text-green-700"}`}>
                                    {r.estado}
                                  </span>
                                </div>
                                <div className="text-slate-700 space-y-1">
                                  <div><b>Tipo diagnóstico:</b> {r.tipo} | <b>PA:</b> {r.pa || "-"} / <b>Temp:</b> {r.temp || "-"}</div>
                                  <div><b>Conducta / Indicaciones:</b> {r.conducta}</div>
                                  {r.diagnostico && <div><b>Diagnóstico:</b> {r.diagnostico}</div>}
                                  {r.tratamiento && <div><b>Tratamiento:</b> {r.tratamiento}</div>}
                                </div>
                                <div className="flex justify-end gap-2 pt-2 border-t text-slate-500">
                                  <button onClick={() => imprimirFichaMedica(r)} className="p-1 px-2.5 border rounded hover:bg-slate-50 flex items-center gap-1">
                                    <Printer className="w-3.5 h-3.5" /> Ver PDF Impresión
                                  </button>
                                  {r.estado === "Activo" && (
                                    <button onClick={() => handleCerrarSaludRegistro(r.id)} className="p-1 px-2.5 bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 rounded">
                                      Dar de Alta / Cerrar
                                    </button>
                                  )}
                                  <button onClick={() => handleDeleteSaludRegistro(r.id)} className="p-1 text-red-500 hover:underline">
                                    Eliminar
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Modal Alarma de Seguimientos Médicos */}
      {showAlarmaModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-600 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="text-xl font-black text-red-700 flex items-center gap-2">🚨 Alarma: Seguimientos en curso</h2>
              <button onClick={() => setShowAlarmaModal(false)} className="p-1 hover:bg-slate-100 rounded">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Planilla de control clínico obligatorio activos con prioridad ALTA.</p>
            <div className="space-y-3">
              {saludRegistros.filter(r => r.prioridad === "Alta" && r.estado === "Activo").map(r => (
                <div key={r.id} className="border p-4 rounded-xl bg-red-50/20 border-red-200 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <div><b>{r.colaborador}</b> (Legajo: {r.legajo})</div>
                    <span className="bg-red-200 text-red-800 px-2 py-0.5 rounded font-extrabold text-[10px]">ALTA PRIORIDAD</span>
                  </div>
                  <div><b>Motivo / Condición:</b> {r.motivo}</div>
                  <div><b>Próximo control requerido:</b> <span className="font-bold text-red-700">{r.proximo || "No especificado"}</span></div>
                  <div className="text-right">
                    <button
                      onClick={() => {
                        const originalColab = empleados.find(emp => emp.legajo === r.legajo);
                        if (originalColab) {
                          setSaludColabSeleccionado(originalColab);
                          setModuloActivo("salud");
                          setShowAlarmaModal(false);
                        }
                      }}
                      className="py-1 px-3 bg-red-600 hover:bg-red-700 text-white rounded font-bold"
                    >
                      Abrir Ficha Clínica
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Modular Summary Dashboard (Report Panel) */}
      {showResumenSaludPanel && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-600 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">📊 Resumen y Análisis del Historial de Salud</h2>
              <button onClick={() => setShowResumenSaludPanel(false)} className="p-1 hover:bg-slate-100 rounded">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="flex gap-2">
              <button onClick={() => setResumenSaludPeriodo("semanal")} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${resumenSaludPeriodo === "semanal" ? "bg-red-600 text-white" : "bg-slate-100 hover:bg-slate-200"}`}>Semana</button>
              <button onClick={() => setResumenSaludPeriodo("mensual")} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${resumenSaludPeriodo === "mensual" ? "bg-red-600 text-white" : "bg-slate-100 hover:bg-slate-200"}`}>Mes</button>
              <button onClick={() => setResumenSaludPeriodo("anual")} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${resumenSaludPeriodo === "anual" ? "bg-red-600 text-white" : "bg-slate-100 hover:bg-slate-200"}`}>Año</button>
              <button onClick={() => setResumenSaludPeriodo("todo")} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${resumenSaludPeriodo === "todo" ? "bg-red-600 text-white" : "bg-slate-100 hover:bg-slate-200"}`}>Todo</button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="border p-3 rounded-lg text-center">
                  <div className="text-slate-400">Total Consultas</div>
                  <div className="text-xl font-bold">{saludRegistros.length}</div>
                </div>
                <div className="border p-3 rounded-lg text-center">
                  <div className="text-slate-400">Accidentes Laborales</div>
                  <div className="text-xl font-bold">{saludRegistros.filter(r => r.tipo.toLowerCase().includes("accidente")).length}</div>
                </div>
                <div className="border p-3 rounded-lg text-center">
                  <div className="text-slate-400">Hipertensión</div>
                  <div className="text-xl font-bold">{saludRegistros.filter(r => r.pa.split("/")[0] && parseInt(r.pa.split("/")[0]) >= 140).length}</div>
                </div>
                <div className="border p-3 rounded-lg text-center">
                  <div className="text-slate-400">Total Altas Recibidas</div>
                  <div className="text-xl font-bold">{saludRegistros.filter(r => r.estado === "Cerrado").length}</div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-bold text-slate-700 mb-2">Desglose de Registros en el Período Elegido:</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b bg-slate-50 text-slate-400">
                        <th className="p-2">Fecha</th>
                        <th className="p-2">Colaborador</th>
                        <th className="p-2">Tipo</th>
                        <th className="p-2">Motivo</th>
                        <th className="p-2 text-right">Prioridad / Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {saludRegistros.map(reg => (
                        <tr key={reg.id} className="border-b hover:bg-slate-50">
                          <td className="p-2 font-semibold text-slate-600">{reg.fecha}</td>
                          <td className="p-2 font-bold">{reg.colaborador}</td>
                          <td className="p-2 text-slate-500">{reg.tipo}</td>
                          <td className="p-2 max-w-xs truncate">{reg.motivo}</td>
                          <td className="p-2 text-right">
                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black ${reg.prioridad === "Alta" ? "bg-red-100 text-red-700" : "bg-slate-100"}`}>
                              {reg.prioridad}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Modal Agregar Actividad */}
      {showActividadModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-600">
            <h3 className="font-bold text-lg text-slate-800">Agregar Actividad Diaria SSO</h3>
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">Fecha</label>
                <input type="date" value={newActFecha} onChange={e => setNewActFecha(e.target.value)} className="w-full border p-2 rounded-lg" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Hora</label>
                <input type="time" value={newActHora} onChange={e => setNewActHora(e.target.value)} className="w-full border p-2 rounded-lg" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Actividad Realizada</label>
                <textarea value={newActTexto} onChange={e => setNewActTexto(e.target.value)} className="w-full border p-2 rounded-lg h-24" placeholder="Ej. Recorrido, inspección, charla..." />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Lugar / Sector / Planta</label>
                <input type="text" value={newActArea} onChange={e => setNewActArea(e.target.value)} className="w-full border p-2 rounded-lg" placeholder="Sala de Faena" />
              </div>
              
              <div>
                <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1">
                  <Camera className="w-4 h-4 text-red-600" />
                  Agregar Foto de Evidencia (Captura o Archivo)
                </label>
                
                {!newActFoto ? (
                  <div className="flex gap-3">
                    {/* Camera Trigger */}
                    <label className="flex-1 border-2 border-dashed border-red-200 hover:border-red-500 bg-red-50/20 hover:bg-red-50/50 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition text-center">
                      <Camera className="w-6 h-6 text-red-600 animate-pulse" />
                      <span className="font-extrabold text-[10px] text-red-700 text-center uppercase leading-tight">TOMAR CON CÁMARA</span>
                      <span className="text-[9px] text-slate-400">Directo de celular / tablet</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (evt) => {
                              setNewActFoto(evt.target?.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                    </label>

                    {/* Standard File Picker */}
                    <label className="flex-1 border-2 border-dashed border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-xl p-4 flex flex-col items-center justify-center gap-1 cursor-pointer transition text-center">
                      <Upload className="w-6 h-6 text-slate-500" />
                      <span className="font-extrabold text-[10px] text-slate-700 text-center uppercase leading-tight">SUBIR ARCHIVO</span>
                      <span className="text-[9px] text-slate-400">Seleccionar de galería</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (evt) => {
                              setNewActFoto(evt.target?.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="border rounded-xl p-3 bg-slate-50 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-lg overflow-hidden border bg-white shadow-sm flex-shrink-0">
                        <img src={newActFoto} alt="Previsualización evidencia" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-700 block">✓ Evidencia cargada</span>
                        <span className="text-[10px] text-slate-400">Listo para registrar</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNewActFoto("")}
                      className="p-1 px-2 border rounded-lg hover:bg-red-50 text-red-600 font-bold hover:border-red-200 transition text-[11px] flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> Quitar
                    </button>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={handleAddActividad} className="flex-1 py-2 bg-red-600 text-white font-bold rounded-lg shadow">Guardar</button>
                <button onClick={() => setShowActividadModal(false)} className="flex-1 py-2 border rounded-lg hover:bg-slate-100 font-bold">Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. Modal Agregar Desvio */}
      {showDesvioModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-600 my-8">
            <h3 className="font-bold text-lg text-slate-800">Registrar Nuevo Desvío de Seguridad</h3>
            <form onSubmit={handleAddDesvio} className="space-y-4 text-xs">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 mb-1">N° Correlativo de Desvío</label>
                  <input type="text" value={newDesNumero} onChange={e => setNewDesNumero(e.target.value)} placeholder="Ej. DS-2026-003" className="w-full border p-2 rounded-lg" />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Fecha</label>
                  <input type="date" value={newDesFecha} onChange={e => setNewDesFecha(e.target.value)} className="w-full border p-2 rounded-lg" />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Lugar / Área</label>
                  <input type="text" value={newDesArea} onChange={e => setNewDesArea(e.target.value)} placeholder="Cámaras de refrigeración" className="w-full border p-2 rounded-lg" />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Clasificación</label>
                  <select value={newDesTipo} onChange={e => setNewDesTipo(e.target.value)} className="w-full border p-2 rounded-lg">
                    <option>Condición insegura</option>
                    <option>Acto inseguro</option>
                    <option>Uso incorrecto de EPP</option>
                    <option>Orden y limpieza</option>
                    <option>Riesgo eléctrico</option>
                    <option>Riesgo mecánico</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Responsable del área</label>
                  <input type="text" value={newDesResp} onChange={e => setNewDesResp(e.target.value)} placeholder="Supervisor" className="w-full border p-2 rounded-lg" />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Urgencia / Prioridad</label>
                  <select value={newDesPrioridad} onChange={e => setNewDesPrioridad(e.target.value)} className="w-full border p-2 rounded-lg">
                    <option>Urgente</option>
                    <option>Moderado</option>
                    <option>Tolerable</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Plazo de Vencimiento / Fecha Límite</label>
                  <input type="date" value={newDesFechaLimite} onChange={e => setNewDesFechaLimite(e.target.value)} className="w-full border p-2 rounded-lg" />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Descripción del desvío observado</label>
                <textarea value={newDesDesc} onChange={e => setNewDesDesc(e.target.value)} placeholder="Describa el acontecimiento..." className="w-full border p-2 rounded-lg h-16" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Riesgos asociados directos</label>
                <textarea value={newDesRiesgos} onChange={e => setNewDesRiesgos(e.target.value)} placeholder="Ej. Caída al mismo nivel, golpes..." className="w-full border p-2 rounded-lg h-16" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Acción correctiva propuesta</label>
                <textarea value={newDesSol} onChange={e => setNewDesSol(e.target.value)} placeholder="Acción inmediata o planificada..." className="w-full border p-2 rounded-lg h-16" />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1">
                  <Camera className="w-4 h-4 text-red-600" />
                  Agregar Fotos de Evidencia (Captura o Archivo)
                </label>
                
                {!newDesFoto ? (
                  <div className="flex gap-3">
                    {/* Camera Trigger */}
                    <label className="flex-1 border-2 border-dashed border-red-200 hover:border-red-500 bg-red-50/20 hover:bg-red-50/50 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition text-center">
                      <Camera className="w-6 h-6 text-red-600 animate-pulse" />
                      <span className="font-extrabold text-xs text-red-700 text-center">TOMAR CON CÁMARA</span>
                      <span className="text-[10px] text-slate-400">Directo de celular / tablet</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (evt) => {
                              setNewDesFoto(evt.target?.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                    </label>

                    {/* Standard File Picker */}
                    <label className="flex-1 border-2 border-dashed border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-xl p-4 flex flex-col items-center justify-center gap-1 cursor-pointer transition text-center">
                      <Upload className="w-6 h-6 text-slate-500" />
                      <span className="font-extrabold text-xs text-slate-700 text-center">SUBIR ARCHIVO</span>
                      <span className="text-[10px] text-slate-400">Seleccionar fotos de galería</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (evt) => {
                              setNewDesFoto(evt.target?.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="border rounded-xl p-3 bg-slate-50 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-lg overflow-hidden border bg-white shadow-sm flex-shrink-0">
                        <img src={newDesFoto} alt="Previsualización evidencia" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-700 block">✓ Evidencia cargada correctamente</span>
                        <span className="text-[10px] text-slate-400">Listo para registrar</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNewDesFoto("")}
                      className="p-1 px-2 border rounded-lg hover:bg-red-50 text-red-600 font-bold hover:border-red-200 transition text-[11px] flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> Quitar
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow">Confirmar y Guardar</button>
                <button type="button" onClick={() => setShowDesvioModal(false)} className="flex-1 py-2.5 border rounded-lg hover:bg-slate-100 font-bold">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================= PRINT ONLY FORMAT VIEWS ======================= */}
      {/* Printable Sheet for Desvio Format */}
      {printDesvioTarget && (() => {
        const isCondicion = ["condición", "condicion", "insegura", "eléctrico", "mecánico", "limpieza"].some(c => printDesvioTarget.tipo?.toLowerCase().includes(c));
        const isActo = !isCondicion;
        const isCerradoSI = printDesvioTarget.estado === "Solucionado";
        const isCerradoNO = !isCerradoSI;
        return (
          <div className="hidden print:block bg-white text-black p-2 font-sans text-[11px] leading-tight w-[100%] max-w-[800px] mx-auto print-desvio-sheet">
            <div className="border border-slate-900 border-2 space-y-0">
               {/* 1. Header Grid */}
               <div className="grid grid-cols-4 border-b-2 border-slate-900 min-h-[50px]">
                 <div className="col-span-1 border-r border-slate-900 p-2 flex items-center justify-center bg-white">
                   <img src="/frigochaco_logo.png" alt="FRIGOCHACO" className="max-h-12 max-w-full object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                 </div>
                 <div className="col-span-2 border-r border-slate-900 flex items-center justify-center p-2 text-center text-slate-900 bg-white">
                   <h2 className="text-sm font-black uppercase tracking-wide">Desvíos de seguridad</h2>
                 </div>
                 <div className="col-span-1 p-2 flex flex-col justify-center text-[10px] space-y-0.5 font-extrabold uppercase text-slate-700 bg-white">
                   <div>REG-SSO-006</div>
                   <div>Rev.: 00</div>
                   <div>Fecha: 02/12/2024</div>
                   <div>Página 1 de 1</div>
                 </div>
               </div>

               {/* 2. Sector / Fecha / N° Desvio. */}
               <div className="grid grid-cols-3 border-b border-slate-900 font-semibold bg-white">
                 <div className="border-r border-slate-900 p-2">
                   <div className="text-[10px] text-slate-500 uppercase font-extrabold">Sector:</div>
                   <div className="font-bold text-[12px] text-black uppercase mt-0.5">{printDesvioTarget.area || "-"}</div>
                 </div>
                 <div className="border-r border-slate-900 p-2">
                   <div className="text-[10px] text-slate-500 uppercase font-extrabold">Fecha:</div>
                   <div className="font-bold text-[12px] text-black mt-0.5">{printDesvioTarget.fecha || "-"}</div>
                 </div>
                 <div className="p-2">
                   <div className="text-[10px] text-slate-500 uppercase font-extrabold">N° Desvío:</div>
                   <div className="font-bold text-[12px] text-red-700 mt-0.5">{printDesvioTarget.numero || "-"}</div>
                 </div>
               </div>

               {/* 3. Clasificación y Descripción */}
               <div className="border-b border-slate-900 bg-white">
                 <div className="p-2 flex justify-between items-center bg-slate-50/50 border-b border-slate-900 select-none">
                   <div className="flex items-center gap-2">
                     <span className="font-extrabold text-[10px] uppercase text-slate-600">Condición Insegura</span>
                     <div className={`w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-bold text-xs ${isCondicion ? 'bg-slate-900 text-white font-black' : 'bg-transparent'}`}>
                       {isCondicion ? "✓" : ""}
                     </div>
                   </div>
                   <div className="text-center font-bold">
                     <span className="font-black uppercase text-[12px] tracking-wider border-b border-slate-900 pb-0.5">Descripción</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <span className="font-extrabold text-[10px] uppercase text-slate-600">Acto Inseguro</span>
                     <div className={`w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-bold text-xs ${isActo ? 'bg-slate-900 text-white' : 'bg-transparent'}`}>
                       {isActo ? "✓" : ""}
                     </div>
                   </div>
                 </div>
                 <div className="p-3 min-h-[60px] whitespace-pre-wrap font-semibold text-xs text-slate-850 leading-relaxed bg-white">
                   {printDesvioTarget.desc}
                 </div>
               </div>

               {/* 4. Riesgos Asociados */}
               <div className="grid grid-cols-6 border-b border-slate-900 min-h-[50px] bg-white">
                 <div className="col-span-1 border-r border-slate-900 bg-slate-100 p-2 font-black uppercase text-[9px] flex items-center justify-center text-center text-slate-600">
                   Riesgos Asociados
                 </div>
                 <div className="col-span-5 p-3 whitespace-pre-wrap text-xs font-semibold text-slate-800 leading-normal bg-white">
                   {printDesvioTarget.riesgos || "-"}
                 </div>
               </div>

               {/* 5. Acción Correctiva */}
               <div className="grid grid-cols-6 border-b border-slate-900 min-h-[50px] bg-white">
                 <div className="col-span-1 border-r border-slate-900 bg-slate-100 p-2 font-black uppercase text-[9px] flex items-center justify-center text-center text-slate-600">
                   Acción Correctiva
                 </div>
                 <div className="col-span-5 p-3 whitespace-pre-wrap text-xs font-semibold text-slate-800 leading-normal bg-white">
                   {printDesvioTarget.sol || "-"}
                 </div>
               </div>

               {/* 6. Prioridad para Eliminación del Peligro */}
               <div className="border-b border-slate-900 select-none bg-white">
                 <div className="bg-slate-200 border-b border-slate-900 text-center font-black text-[10px] uppercase py-1 tracking-wider text-slate-700">
                   Prioridad para Eliminación del Peligro
                 </div>
                 
                 <div className="grid grid-cols-12 border-b border-slate-900">
                   <div className="col-span-3 p-1.5 font-bold border-r border-slate-900 flex items-center pl-3">Urgente</div>
                   <div className="col-span-2 border-r border-slate-900 p-1.5 flex items-center justify-center">
                     <div className={`w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-bold text-xs bg-white ${printDesvioTarget.prioridad?.toLowerCase().includes("urgente") ? "bg-slate-900 text-white font-black" : ""}`}>
                       {printDesvioTarget.prioridad?.toLowerCase().includes("urgente") ? "✓" : ""}
                     </div>
                   </div>
                   <div className="col-span-7 p-1.5 flex items-center font-bold pl-3 text-slate-600">No continuar tareas hasta el control</div>
                 </div>

                 <div className="grid grid-cols-12 border-b border-slate-900">
                   <div className="col-span-3 p-1.5 font-bold border-r border-slate-900 flex items-center pl-3">Moderado</div>
                   <div className="col-span-2 border-r border-slate-900 p-1.5 flex items-center justify-center">
                     <div className={`w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-bold text-xs bg-white ${printDesvioTarget.prioridad?.toLowerCase().includes("moderado") ? "bg-slate-900 text-white font-black" : ""}`}>
                       {printDesvioTarget.prioridad?.toLowerCase().includes("moderado") ? "✓" : ""}
                     </div>
                   </div>
                   <div className="col-span-7 p-1.5 flex items-center font-bold pl-3 text-slate-600">1 semana, establecer controles administrativos</div>
                 </div>

                 <div className="grid grid-cols-12">
                   <div className="col-span-3 p-1.5 font-bold border-r border-slate-900 flex items-center pl-3">Tolerable</div>
                   <div className="col-span-2 border-r border-slate-900 p-1.5 flex items-center justify-center">
                     <div className={`w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-bold text-xs bg-white ${printDesvioTarget.prioridad?.toLowerCase().includes("tolerable") ? "bg-slate-900 text-white font-black" : ""}`}>
                       {printDesvioTarget.prioridad?.toLowerCase().includes("tolerable") ? "✓" : ""}
                     </div>
                   </div>
                   <div className="col-span-7 p-1.5 flex items-center font-bold pl-3 text-slate-600">1 mes Planificar controles dentro del plan mensual</div>
                 </div>
               </div>

               {/* 7. Firmas y Firmantes */}
               <div className="grid grid-cols-3 border-b border-slate-900 text-center bg-white">
                 <div className="border-r border-slate-900">
                   <div className="bg-slate-100 border-b border-slate-900 font-black py-1 text-[9px] uppercase text-slate-600">Seguridad Industrial</div>
                   <div className="h-16 flex flex-col justify-end pb-1.5 px-1 bg-white">
                     <div className="text-[9px] text-slate-400 font-bold border-t border-dotted border-slate-300 pt-0.5 mx-2">Firma y Sello</div>
                   </div>
                 </div>
                 
                 <div className="border-r border-slate-900">
                   <div className="bg-slate-100 border-b border-slate-900 font-black py-1 text-[9px] uppercase text-slate-600">Encargado de la Acción Correctiva</div>
                   <div className="h-16 flex flex-col justify-end pb-1.5 px-1 bg-white">
                     <div className="text-[10px] font-extrabold text-slate-800 line-clamp-1 truncate">{printDesvioTarget.resp || "-"}</div>
                     <div className="text-[9px] text-slate-400 font-bold border-t border-dotted border-slate-300 pt-0.5 mx-2">Firma y Aclaración</div>
                   </div>
                 </div>
                 
                 <div>
                   <div className="bg-slate-100 border-b border-slate-900 font-black py-1 text-[9px] uppercase text-slate-600">Gerente del área</div>
                   <div className="h-16 flex flex-col justify-end pb-1.5 px-1 bg-white">
                     <div className="text-[9px] text-slate-400 font-bold border-t border-dotted border-slate-300 pt-0.5 mx-2">Firma y Aclaración</div>
                   </div>
                 </div>
               </div>

               {/* 8. Desvío Cerrado SI/NO */}
               <div className="grid grid-cols-12 border-b border-slate-900 select-none bg-white">
                 <div className="col-span-3 bg-slate-100 border-r border-slate-900 font-black text-[9px] uppercase p-1.5 flex items-center justify-center text-center text-slate-600">
                   Desvío Cerrado
                 </div>
                 <div className="col-span-9 p-1.5 flex items-center justify-center gap-16 bg-white">
                   <div className="flex items-center gap-3">
                     <span className="font-extrabold text-[10px]">SI</span>
                     <div className={`w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-bold text-xs bg-white ${isCerradoSI ? "bg-slate-900 text-white font-black" : ""}`}>
                       {isCerradoSI ? "✓" : ""}
                     </div>
                   </div>

                   <div className="flex items-center gap-3">
                     <span className="font-extrabold text-[10px]">NO</span>
                     <div className={`w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-bold text-xs bg-white ${isCerradoNO ? "bg-slate-900 text-white font-black" : ""}`}>
                       {isCerradoNO ? "✓" : ""}
                     </div>
                   </div>
                 </div>
               </div>

               {/* 9. Motivo */}
               <div className="border-b border-slate-900 bg-white">
                 <div className="bg-slate-200 text-center font-black text-[10px] uppercase py-1 tracking-wider border-b border-slate-900 text-slate-700">
                   MOTIVO
                 </div>
                 <div className="p-3 min-h-[50px] text-[11px] font-bold text-slate-800 bg-white whitespace-pre-wrap leading-relaxed">
                   {printDesvioTarget.resolucion ? printDesvioTarget.resolucion : <span className="text-slate-300 italic font-medium">No se registran causas de cierre o motivos específicos de desvío todavía.</span>}
                 </div>
               </div>

               {/* 10. Fechas exactas */}
               <div className="grid grid-cols-2 border-b border-slate-900 text-[11px] font-bold bg-white">
                 <div className="border-r border-slate-900 p-2 flex justify-between items-center">
                   <span className="font-extrabold text-slate-500 uppercase text-[9px]">Fecha Límite Vencimiento:</span>
                   <span className="font-mono font-extrabold text-slate-900 border-b border-dotted border-black pb-0.5 px-3 min-w-[120px] text-center">{printDesvioTarget.fechaLimite || "-"}</span>
                 </div>
                 <div className="p-2 flex justify-between items-center">
                   <span className="font-extrabold text-slate-500 uppercase text-[9px]">Fecha Real de Cierre:</span>
                   <span className="font-mono font-extrabold text-slate-900 border-b border-dotted border-black pb-0.5 px-3 min-w-[120px] text-center">{printDesvioTarget.fechaResolucion || "_____/_____/__________"}</span>
                 </div>
               </div>

               {/* 11. Observaciones */}
               <div className="bg-white">
                 <div className="bg-slate-200 text-center font-black text-[10px] uppercase py-1 tracking-wider border-b border-slate-900 text-slate-700">
                   Observaciones
                 </div>
                 <div className="p-3 min-h-[85px] text-[11px] font-bold text-slate-800 bg-white whitespace-pre-wrap leading-relaxed">
                   {printDesvioTarget.obs || <span className="text-slate-300 italic font-medium">Sin observaciones cargadas.</span>}
                 </div>
               </div>
            </div>

            {/* Explicit css print styles injected directly to ensure page breaking works across all browsers */}
            <style dangerouslySetInnerHTML={{ __html: `
              @media print {
                @page {
                  size: auto;
                  margin: 0 !important;
                }
                body {
                  margin: 0 !important;
                  padding: 0 !important;
                  background-color: #ffffff !important;
                }
                .print-desvio-sheet {
                  padding: 15mm 15mm !important;
                  box-sizing: border-box !important;
                  width: 100% !important;
                  background-color: #ffffff !important;
                }
                .force-print-break-page {
                  page-break-before: always !important;
                  break-before: page !important;
                  break-before: always !important;
                  display: block !important;
                  position: relative !important;
                  float: none !important;
                  clear: both !important;
                  margin-top: 15mm !important;
                }
              }
            `}} />

            {/* Evidence photos appendix in printed page */}
            {(printDesvioTarget.foto || printDesvioTarget.fotoResolucion) && (
              <div 
                className="force-print-break-page mt-8 border-t border-dashed border-slate-300 pt-6 select-none block bg-white"
                style={{ 
                  pageBreakBefore: "always",
                  breakBefore: "page"
                }}
              >
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-4 text-center">ANEXO DE EVIDENCIAS FOTOGRÁFICAS REGISTRADAS</h4>
                <div className="grid grid-cols-2 gap-6 bg-white">
                  {printDesvioTarget.foto && (
                    <div className="border border-slate-300 rounded-xl p-3 text-center bg-slate-50 bg-white">
                      <div className="text-[9px] font-black text-slate-500 uppercase mb-2">① Foto Evidencia Inicial</div>
                      <img src={printDesvioTarget.foto} alt="Evidencia Inicial" className="max-h-56 mx-auto rounded-lg object-contain border border-slate-200 bg-white shadow-xs" referrerPolicy="no-referrer" />
                    </div>
                  )}
                  {printDesvioTarget.fotoResolucion && (
                    <div className="border border-slate-300 rounded-xl p-3 text-center bg-slate-50 bg-white">
                      <div className="text-[9px] font-black text-green-700 uppercase mb-2">② Foto Evidencia de Solución</div>
                      <img src={printDesvioTarget.fotoResolucion} alt="Prueba Sol solución" className="max-h-56 mx-auto rounded-lg object-contain border border-slate-200 bg-white shadow-xs" referrerPolicy="no-referrer" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Printable Sheet for Ficha Clinical Card */}
      {printFichaTarget && (
        <div className="hidden print:block absolute inset-0 bg-white text-black p-8 font-sans">
          <div className="border-2 border-slate-900 p-6 space-y-6">
            <div className="grid grid-cols-4 border-b-2 border-slate-900 pb-4 items-center">
              <div className="col-span-1 text-lg font-black tracking-widest text-green-800">FRIGOCHACO</div>
              <div className="col-span-2 text-center text-xl font-bold uppercase">FICHA DE SALUD OCUPACIONAL</div>
              <div className="col-span-1 text-right text-xs">
                <div>REG-SALUD-002</div>
                <div>REG-ID: {printFichaTarget.id}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><b>Colaborador:</b> {printFichaTarget.colaborador} (Legajo: {printFichaTarget.legajo})</div>
              <div><b>Cédula N°:</b> {printFichaTarget.cedula || "-"}</div>
              <div><b>Sector / Turno:</b> {printFichaTarget.sector || "-"}</div>
              <div><b>Profesional Médico:</b> {printFichaTarget.medico}</div>
            </div>

            <div className="border-t pt-4 space-y-2 text-sm bg-slate-50 p-4 rounded">
              <legend className="font-extrabold text-xs uppercase tracking-wider text-slate-400">Signos Vitales y Clínicos</legend>
              <div className="grid grid-cols-4 gap-4 text-xs">
                <div><b>P.A (mmHg):</b> {printFichaTarget.pa || "-"}</div>
                <div><b>F.C (lpm):</b> {printFichaTarget.fc || "-"}</div>
                <div><b>Temp (°C):</b> {printFichaTarget.temp || "-"}</div>
                <div><b>Otros datos:</b> {printFichaTarget.dato || "-"}</div>
              </div>
            </div>

            <div className="border-t pt-4 space-y-4 text-sm">
              <div><b>Motivo / Causa de la consulta:</b> {printFichaTarget.motivo}</div>
              <div><b>Procedimiento / Conducta Médica adoptada:</b> {printFichaTarget.conducta || "-"}</div>
              {printFichaTarget.diagnostico && <div><b>Diagnóstico Definitivo (Uso Médico):</b> {printFichaTarget.diagnostico}</div>}
              {printFichaTarget.tratamiento && <div><b>Tratamiento indicado:</b> {printFichaTarget.tratamiento}</div>}
              {printFichaTarget.reposo && <div><b>Plazo de Reposo indicado:</b> <span className="font-bold text-red-600">{printFichaTarget.reposo}</span></div>}
            </div>

            <div className="grid grid-cols-2 gap-8 text-center pt-20">
              <div className="border-t border-slate-900 pt-2 text-xs">Firma y Sello del Médico / Enfermero</div>
              <div className="border-t border-slate-900 pt-2 text-xs">Firma del Colaborador Asistido</div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Lightbox Modal for Evidence Photos */}
      {activeLightboxImg && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setActiveLightboxImg(null)}
        >
          <div className="absolute top-4 right-4 flex gap-4 items-center text-white text-sm">
            <span>Haga clic en cualquier lado para cerrar</span>
            <button 
              onClick={(e) => { e.stopPropagation(); setActiveLightboxImg(null); }}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
          <div className="max-w-4xl max-h-[85vh] w-full flex items-center justify-center p-4" onClick={e => e.stopPropagation()}>
            <img 
              src={activeLightboxImg} 
              alt="Evidencia Ampliada" 
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl border-4 border-white/15" 
            />
          </div>
        </div>
      )}

      {/* 8. Modal Resolver Desvío con Evidencia */}
      {solvingDesvioId && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border-t-8 border-green-600 my-8">
            <h3 className="font-extrabold text-lg text-slate-800 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Cargar Solución de Desvío
            </h3>
            <form onSubmit={submitResolverDesvio} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Descripción de la resolución / acciones aplicadas</label>
                <textarea 
                  value={solvingText} 
                  onChange={e => setSolvingText(e.target.value)} 
                  placeholder="Ej. Se procedió a reparar la rejilla de desagüe rota y se colocaron bandas antideslizantes nuevas..." 
                  className="w-full border p-2.5 rounded-lg h-24 focus:ring-2 focus:ring-green-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1">
                  <Camera className="w-4 h-4 text-green-600" />
                  Foto Evidencia de Solución
                </label>
                
                {!solvingFoto ? (
                  <div className="flex gap-2">
                    {/* Camera Trigger */}
                    <label className="flex-1 border-2 border-dashed border-green-200 hover:border-green-500 bg-green-50/20 hover:bg-green-50/50 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                      <Camera className="w-5 h-5 text-green-600" />
                      <span className="font-bold text-[11px] text-green-800 leading-none">TOMAR FOTO</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (evt) => {
                              setSolvingFoto(evt.target?.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                    </label>

                    {/* Standard File Picker */}
                    <label className="flex-1 border-2 border-dashed border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                      <Upload className="w-5 h-5 text-slate-500" />
                      <span className="font-bold text-[11px] text-slate-700 leading-none">SUBIR FILE</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (evt) => {
                              setSolvingFoto(evt.target?.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="border border-green-200 rounded-xl p-2 bg-green-50/40 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-12 rounded-lg overflow-hidden border bg-white shadow-sm flex-shrink-0">
                        <img src={solvingFoto} alt="Previsualización solución" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-green-800 block">✓ Solución cargada</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSolvingFoto("")}
                      className="p-1 px-2 border rounded-lg hover:bg-amber-50 text-amber-700 font-bold hover:border-amber-200 transition text-[10px]"
                    >
                      Quitar
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow">Guardar Solución</button>
                <button type="button" onClick={() => setSolvingDesvioId(null)} className="flex-1 py-2 border rounded-lg hover:bg-slate-100 font-bold">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="bg-slate-900 text-white text-center py-4 text-xs mt-12 print:hidden">
        <div>FRIGOCHACO | COMPROMETIDOS CON LA SEGURIDAD, CALIDAD Y BIENESTAR DE NUESTRA GENTE</div>
        <div className="text-slate-500 mt-1">© {new Date().getFullYear()} Sistema de Gestión de Planta Integrada e-SSO</div>
      </footer>
    </div>
  );
}
