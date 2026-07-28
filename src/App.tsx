import React, { useState, useEffect, useRef } from "react";
import {
  Home,
  Shield,
  Trash2,
  Plus,
  Search,
  FileText,
  CheckCircle,
  XCircle,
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
  Save,
  UserPlus,
  X,
  Upload,
  Download,
  Edit,
  Image,
  ClipboardCheck
} from "lucide-react";

// Helper for local date string YYYY-MM-DD
const getLocalDateString = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const normalizeDateStr = (raw: any): string => {
  if (!raw) return "";
  let s = String(raw).trim();
  if (s.includes("T")) s = s.split("T")[0].trim();
  if (s.includes(" ")) s = s.split(" ")[0].trim();
  s = s.slice(0, 10).trim();

  // Handle DD/MM/YYYY or DD-MM-YYYY
  if (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/.test(s)) {
    const parts = s.split(/[\/\-]/);
    const day = parts[0].padStart(2, "0");
    const month = parts[1].padStart(2, "0");
    const year = parts[2];
    return `${year}-${month}-${day}`;
  }

  // Handle YYYY/MM/DD or YYYY-MM-DD
  if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/.test(s)) {
    const parts = s.split(/[\/\-]/);
    const year = parts[0];
    const month = parts[1].padStart(2, "0");
    const day = parts[2].padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  return s;
};

const formatDisplayDate = (raw: any): string => {
  const norm = normalizeDateStr(raw);
  if (!norm || !/^\d{4}-\d{2}-\d{2}$/.test(norm)) return String(raw || "");
  const [y, m, d] = norm.split("-");
  return `${d}/${m}/${y}`;
};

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

interface InspeccionChecklist {
  id: number;
  fecha: string;
  sector: string;
  tecnico: string;
  respuestas: { [itemKey: string]: "SI" | "NO" | "N/A" };
  observaciones: string;
  desviosAsociados: { [itemKey: string]: string }; // Map of itemKey to deviation correlative number
  
  // Ambulance register optional fields
  tipo?: "ambulancia" | "general";
  turno?: string;
  vehiculo?: string;
  chapa?: string;
  habilitacionAlDia?: "SI" | "NO";
  fechaVencimientoHabilitacion?: string;
  kilometraje?: string;
  combustible?: "1/4" | "1/2" | "3/4" | "FULL" | "";
  luces?: {
    baja: boolean;
    alta: boolean;
    buscahuella: boolean;
    stop: boolean;
    cabinaFrontal: boolean;
    cabinaPosterior: boolean;
    barraFrontal: boolean;
    barraPosterior: boolean;
    sirenaVolumen: boolean;
    sirenaSonido: boolean;
  };
  aireAcondicionado?: {
    frontal: boolean;
    cabinaPosterior: boolean;
    extractor: boolean;
  };
  radio?: string;
  neumaticos?: string;
  bateria?: string;
  detallesObservados?: string;
  responsable?: string;
  tipoInspeccion?: "produccion" | "externo";
  tipoTrabajoExterno?: string;
  foto?: string;
}

interface ChecklistMensualItem {
  id: string;
  fecha: string;
  responsable: string;
  area: string;
  verificado: boolean;
  verificadoPor?: string;
  fechaVerificacion?: string;
}

interface BioseguridadChecklist {
  id: string;
  fecha: string;
  responsable: string;
  observaciones: string;
  respuestas: { [itemKey: string]: "CUMPLE" | "NO_CUMPLE" };
}

interface ChecklistItem {
  key: string;
  text: string;
}

interface ChecklistCategory {
  id: number;
  title: string;
  items: ChecklistItem[];
}

const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
  {
    id: 1,
    title: "1. CONDICIONES DE LOS COLABORADORES",
    items: [
      { key: "colab_1", text: "Utilizan uniforme diario y se encuentra en buen estado" },
      { key: "colab_2", text: "Utilizan todos los elementos de protección individual" },
      { key: "colab_3", text: "Utilizan EPI específico (anticorte, malla, guantes, etc.)" },
      { key: "colab_4", text: "Utilizan calzado adecuado para la tarea" },
      { key: "colab_5", text: "Realizan sus operaciones siguiendo el procedimiento establecido" },
      { key: "colab_6", text: "Se observan brigadistas identificados en el sector" },
      { key: "colab_7", text: "Se observan actos inseguros durante la inspección" },
      { key: "colab_8", text: "Utilizan correctamente protector auditivo" },
      { key: "colab_9", text: "Manipulan cuchillos y herramientas de forma segura" }
    ]
  },
  {
    id: 2,
    title: "2. CONDICIONES DEL ÁREA DE TRABAJO",
    items: [
      { key: "area_1", text: "Señalética de seguridad en buen estado" },
      { key: "area_2", text: "Orden y limpieza adecuados" },
      { key: "area_3", text: "Escaleras, pasamanos y plataformas seguras" },
      { key: "area_4", text: "Ventilación adecuada de la zona de trabajo" },
      { key: "area_5", text: "Iluminación adecuada" },
      { key: "area_6", text: "Duchas and lavaojos de emergencia operativos" },
      { key: "area_7", text: "Sistemas de parada de emergencia visibles y accesibles" },
      { key: "area_8", text: "Pasillos y vías de circulación despejados" },
      { key: "area_9", text: "Rutas de evacuación libres de obstáculos" }
    ]
  },
  {
    id: 3,
    title: "3. PREVENCIÓN DE INCENDIOS Y EMERGENCIAS",
    items: [
      { key: "inc_1", text: "Extintores en buenas condiciones" },
      { key: "inc_2", text: "Luces de emergencia operativas" },
      { key: "inc_3", text: "Salidas de emergencia señalizadas y despejadas" },
      { key: "inc_4", text: "Pulsadores de emergencia accesibles" },
      { key: "inc_5", text: "Sistemas de detección de incendio operativos" },
      { key: "inc_6", text: "Botiquín de primeros auxilios disponible" },
      { key: "inc_7", text: "DEA accesible y señalizado" }
    ]
  },
  {
    id: 4,
    title: "4. CONDICIONES DE INFRAESTRUCTURA",
    items: [
      { key: "infra_1", text: "Condición de máquinas y equipos" },
      { key: "infra_2", text: "Guardas de seguridad de máquinas y equipo instaladas y operativas" },
      { key: "infra_3", text: "Paradas de emergencia funcionales" },
      { key: "infra_4", text: "Condición de equipos eléctricos" },
      { key: "infra_5", text: "Tableros eléctricos cerrados y señalizados" },
      { key: "infra_6", text: "Sistema de puesta a tierra en buen estado" },
      { key: "infra_7", text: "Ausencia de fugas de agua" },
      { key: "infra_8", text: "Ausencia de fugas de vapor" },
      { key: "infra_9", text: "Estado general de cámaras frigoríficas" },
      { key: "infra_10", text: "Puertas de cámaras frigoríficas operativas" }
    ]
  },
  {
    id: 5,
    title: "5. REFRIGERACIÓN Y AMONÍACO",
    items: [
      { key: "ref_1", text: "Ausencia de olor a amoníaco" },
      { key: "ref_2", text: "Detectores de amoníaco operativos" },
      { key: "ref_3", text: "Tuberías identificadas correctamente" },
      { key: "ref_4", text: "Acceso libre a válvulas de emergencia" }
    ]
  }
];

const TRABAJO_EXTERNO_MASTER_CATEGORIES: ChecklistCategory[] = [
  {
    id: 201,
    title: "1. DOCUMENTACIÓN Y AUTORIZACIÓN DEL TRABAJO",
    items: [
      { key: "ext_doc_1", text: "El trabajo cuenta con autorización previa del área responsable" },
      { key: "ext_doc_2", text: "Existe orden de trabajo, solicitud o permiso autorizado" },
      { key: "ext_doc_3", text: "Se realizó análisis previo de riesgo: ATS / IPER / charla preoperacional" },
      { key: "ext_doc_4", text: "Los trabajadores conocen los riesgos de la actividad" },
      { key: "ext_doc_5", text: "El personal contratista o interno fue informado sobre normas de SSO" },
      { key: "ext_doc_6", text: "Se cuenta con responsable designado para supervisar el trabajo" },
      { key: "ext_doc_7", text: "El personal se encuentra identificado correctamente" },
      { key: "ext_doc_8", text: "Se verificó que el trabajo no afecte áreas productivas, tránsito o servicios críticos" }
    ]
  },
  {
    id: 202,
    title: "2. CONDICIONES GENERALES DEL ÁREA DE TRABAJO",
    items: [
      { key: "ext_cond_1", text: "El área se encuentra delimitada y señalizada correctamente" },
      { key: "ext_cond_2", text: "Existen carteles de advertencia visibles para terceros" },
      { key: "ext_cond_3", text: "El área mantiene orden y limpieza durante la actividad" },
      { key: "ext_cond_4", text: "No existen materiales sueltos que puedan generar tropiezos o caídas" },
      { key: "ext_cond_5", text: "Las vías de circulación permanecen despejadas" },
      { key: "ext_cond_6", text: "El trabajo no obstruye salidas de emergencia, extintores, hidrantes o tableros eléctricos" },
      { key: "ext_cond_7", text: "Existe iluminación suficiente para realizar la tarea de forma segura" },
      { key: "ext_cond_8", text: "El área cuenta con ventilación adecuada según el tipo de trabajo" }
    ]
  },
  {
    id: 203,
    title: "3. EQUIPOS DE PROTECCIÓN INDIVIDUAL",
    items: [
      { key: "ext_epi_1", text: "Los trabajadores utilizan casco de seguridad cuando corresponde" },
      { key: "ext_epi_2", text: "Utilizan calzado de seguridad adecuado" },
      { key: "ext_epi_3", text: "Utilizan guantes adecuados al tipo de tarea" },
      { key: "ext_epi_4", text: "Utilizan protección ocular o facial cuando existe riesgo de partículas, polvo o salpicaduras" },
      { key: "ext_epi_5", text: "Utilizan protección auditiva cuando existe exposición a ruido" },
      { key: "ext_epi_6", text: "Utilizan arnés y línea de vida cuando existe trabajo en altura" },
      { key: "ext_epi_7", text: "Utilizan chaleco reflectivo cuando trabajan en zonas de tránsito vehicular" },
      { key: "ext_epi_8", text: "Los EPI se encuentran en buen estado y son utilizados correctamente" }
    ]
  },
  {
    id: 204,
    title: "4. HERRAMIENTAS, MÁQUINAS Y EQUIPOS",
    items: [
      { key: "ext_her_1", text: "Las herramientas manuales se encuentran en buen estado" },
      { key: "ext_her_2", text: "Las herramientas eléctricas cuentan con cables, enchufes y protecciones en buen estado" },
      { key: "ext_her_3", text: "Las máquinas o equipos poseen guardas de seguridad cuando corresponde" },
      { key: "ext_her_4", text: "Se utilizan extensiones eléctricas adecuadas y sin empalmes inseguros" },
      { key: "ext_her_5", text: "Los equipos se encuentran apoyados o instalados de forma estable" },
      { key: "ext_her_6", text: "No se observan herramientas improvisadas o uso incorrecto de equipos" },
      { key: "ext_her_7", text: "Los trabajadores mantienen distancia segura de equipos en movimiento" },
      { key: "ext_her_8", text: "Existe supervisión durante el uso de equipos de riesgo" }
    ]
  },
  {
    id: 205,
    title: "5. TRABAJOS EN ALTURA",
    items: [
      { key: "ext_alt_1", text: "Se verificó la necesidad de permiso para trabajo en altura" },
      { key: "ext_alt_2", text: "Escaleras, andamios o plataformas se encuentran en buen estado" },
      { key: "ext_alt_3", text: "Los andamios cuentan con base firme, barandas y acceso seguro" },
      { key: "ext_alt_4", text: "El personal utiliza arnés de seguridad cuando corresponde" },
      { key: "ext_alt_5", text: "Existe punto de anclaje seguro para línea de vida" },
      { key: "ext_alt_6", text: "La zona inferior se encuentra señalizada para evitar paso de personas" },
      { key: "ext_alt_7", text: "Las herramientas están aseguradas para evitar caída de objetos" },
      { key: "ext_alt_8", text: "No se realizan trabajos en altura bajo condiciones climáticas inseguras" }
    ]
  },
  {
    id: 206,
    title: "6. TRABAJOS ELÉCTRICOS",
    items: [
      { key: "ext_elec_1", text: "El trabajo eléctrico fue autorizado por personal competente" },
      { key: "ext_elec_2", text: "Se verificó corte de energía cuando corresponde" },
      { key: "ext_elec_3", text: "Se aplicó bloqueo y etiquetado cuando corresponde" },
      { key: "ext_elec_4", text: "Los tableros eléctricos permanecen cerrados y señalizados" },
      { key: "ext_elec_5", text: "No existen cables expuestos o conexiones improvisadas" },
      { key: "ext_elec_6", text: "Las extensiones eléctricas están protegidas contra humedad, golpes o tránsito" },
      { key: "ext_elec_7", text: "El personal utiliza EPI dieléctrico cuando corresponde" },
      { key: "ext_elec_8", text: "Se evita trabajar con electricidad en zonas húmedas o sin protección adecuada" }
    ]
  },
  {
    id: 207,
    title: "7. CONSTRUCCIÓN, EXCAVACIÓN Y OBRA CIVIL",
    items: [
      { key: "ext_const_1", text: "La zona de obra se encuentra correctamente cercada o delimitada" },
      { key: "ext_const_2", text: "Materiales de construcción están apilados de forma segura" },
      { key: "ext_const_3", text: "Se controla el riesgo de caída de objetos" },
      { key: "ext_const_4", text: "Las excavaciones están señalizadas y protegidas" },
      { key: "ext_const_5", text: "Se verificó ausencia de instalaciones eléctricas, cañerías o servicios enterrados antes de excavar" },
      { key: "ext_const_6", text: "Existe acceso seguro a zanjas, excavaciones o zonas elevadas" },
      { key: "ext_const_7", text: "Se controla la generación de polvo, residuos o escombros" },
      { key: "ext_const_8", text: "Se evita el ingreso de personas no autorizadas al área de trabajo" }
    ]
  },
  {
    id: 208,
    title: "8. TRABAJOS EN CALIENTE: SOLDADURA, CORTE O AMOLADO",
    items: [
      { key: "ext_cal_1", text: "Existe permiso para trabajo en caliente cuando corresponde" },
      { key: "ext_cal_2", text: "Se retiraron materiales combustibles del área" },
      { key: "ext_cal_3", text: "Hay extintor disponible y accesible en el lugar" },
      { key: "ext_cal_4", text: "Se utilizan pantallas o protección para evitar proyección de chispas" },
      { key: "ext_cal_5", text: "El personal utiliza protección facial, ocular, guantes y ropa adecuada" },
      { key: "ext_cal_6", text: "Cilindros de gases se encuentran sujetos y alejados de fuentes de calor" },
      { key: "ext_cal_7", text: "Se verifica el área al finalizar para descartar riesgo de incendio" },
      { key: "ext_cal_8", text: "Existe vigilancia posterior cuando el riesgo lo requiere" }
    ]
  },
  {
    id: 209,
    title: "9. TRÁNSITO, VEHÍCULOS, IZAJE Y MOVIMIENTO DE CARGAS",
    items: [
      { key: "ext_tran_1", text: "El área de circulación de vehículos está señalizada" },
      { key: "ext_tran_2", text: "Existe separación segura entre peatones y vehículos" },
      { key: "ext_tran_3", text: "Los equipos de izaje o movimiento de carga son operados por personal autorizado" },
      { key: "ext_tran_4", text: "Eslingas, cadenas, ganchos o accesorios se encuentran en buen estado" },
      { key: "ext_tran_5", text: "La carga se encuentra correctamente asegurada" },
      { key: "ext_tran_6", text: "No se permite el paso de personas bajo cargas suspendidas" },
      { key: "ext_tran_7", text: "Se utiliza guía o señalero cuando corresponde" },
      { key: "ext_tran_8", text: "Los vehículos o equipos poseen alarma, luces y condiciones básicas de seguridad" }
    ]
  },
  {
    id: 210,
    title: "10. SUSTANCIAS QUÍMICAS, RESIDUOS Y MEDIO AMBIENTE",
    items: [
      { key: "ext_quim_1", text: "Los productos químicos están identificados correctamente" },
      { key: "ext_quim_2", text: "Se cuenta con hoja de seguridad cuando corresponde" },
      { key: "ext_quim_3", text: "Los productos se encuentran almacenados de forma segura" },
      { key: "ext_quim_4", text: "Se evita el derrame de sustancias químicas, combustibles o aceites" },
      { key: "ext_quim_5", text: "Existe contención o bandeja para productos con riesgo de derrame" },
      { key: "ext_quim_6", text: "Los residuos generados son retirados o almacenados adecuadamente" },
      { key: "ext_quim_7", text: "No se observa contaminación de suelo, desagües o áreas verdes" },
      { key: "ext_quim_8", text: "El área queda limpia al finalizar el trabajo" }
    ]
  },
  {
    id: 211,
    title: "11. PREVENCIÓN DE INCENDIOS Y RESPUESTA A EMERGENCIAS",
    items: [
      { key: "ext_inc_1", text: "El área cuenta con extintor cercano, visible y accesible" },
      { key: "ext_inc_2", text: "Las rutas de evacuación se mantienen despejadas" },
      { key: "ext_inc_3", text: "El personal conoce cómo comunicar una emergencia" },
      { key: "ext_inc_4", text: "Se identificó el punto de reunión o zona segura más cercana" },
      { key: "ext_inc_5", text: "El botiquín o punto de asistencia se encuentra disponible según necesidad" },
      { key: "ext_inc_6", text: "El trabajo no afecta alarmas, detectores, pulsadores o sistemas contra incendio" },
      { key: "ext_inc_7", text: "Existe medio de comunicación disponible ante emergencia" }
    ]
  },
  {
    id: 212,
    title: "12. CIERRE DEL TRABAJO",
    items: [
      { key: "ext_cier_1", text: "Se retiraron herramientas, equipos y materiales sobrantes" },
      { key: "ext_cier_2", text: "El área quedó limpia, ordenada y segura" },
      { key: "ext_cier_3", text: "Se retiró señalización temporal cuando ya no corresponde" },
      { key: "ext_cier_4", text: "Se verificó que no queden riesgos eléctricos, mecánicos o de incendio" },
      { key: "ext_cier_5", text: "Se comunicó la finalización del trabajo al responsable del área" },
      { key: "ext_cier_6", text: "Se registraron observaciones, desvíos o acciones pendientes" },
      { key: "ext_cier_7", text: "Se tomaron fotografías de respaldo antes / durante / después cuando corresponde" },
      { key: "ext_cier_8", text: "El trabajo queda liberado de forma segura" }
    ]
  }
];

const USUARIOS = [
  { usuario: "arnold", clave: "SSO385", nombre: "Arnold" },
  { usuario: "jorge", clave: "SSO065", nombre: "Jorge" },
  { usuario: "anneli", clave: "Anneli123", nombre: "Anneli" },
  { usuario: "gladys", clave: "Gladys123", nombre: "Gladys" }
];

const PROFESIONALES_SALUD = [
  { nombre: "Enf. Gladys Benitez", rol: "basico", cargo: "Enfermería" },
  { nombre: "Lic. Arnold Martinez", rol: "basico", cargo: "Licenciado" },
  { nombre: "Tec. Jorge Miranda", rol: "basico", cargo: "Técnico" },
  { nombre: "Dr. Luis Mendoza", rol: "medico", cargo: "Médico" },
  { nombre: "Dr. Diego Acha", rol: "medico", cargo: "Médico" },
  { nombre: "Dr. Miguel Gonzalez", rol: "medico", cargo: "Médico" }
];

const getFotosList = (fieldValue?: string | null): string[] => {
  if (!fieldValue) return [];
  if (fieldValue.startsWith("[")) {
    try {
      return JSON.parse(fieldValue);
    } catch {
      // fallback
    }
  }
  return fieldValue.split("|").filter((x) => x.trim() !== "");
};

const removeFotoFromField = (currentFieldVal: string, indexToRemove: number): string => {
  const currentList = getFotosList(currentFieldVal);
  return currentList.filter((_, idx) => idx !== indexToRemove).join("|");
};

const splitResponsibles = (str: string): string[] => {
  if (!str) return [];
  const result: string[] = [];
  let current = "";
  let parenDepth = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    if (char === '(') {
      parenDepth++;
      current += char;
    } else if (char === ')') {
      if (parenDepth > 0) parenDepth--;
      current += char;
    } else if ((char === ',' || char === ';') && parenDepth === 0) {
      if (current.trim()) {
        result.push(current.trim());
      }
      current = "";
    } else {
      current += char;
    }
  }
  if (current.trim()) {
    result.push(current.trim());
  }
  return result;
};

interface DebouncedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onDebounce: (val: string) => void;
  value: string;
}

const DebouncedInput: React.FC<DebouncedInputProps> = ({ value, onDebounce, className, placeholder, type = "text", ...props }) => {
  const [innerVal, setInnerVal] = useState(value);
  useEffect(() => {
    setInnerVal(value);
  }, [value]);
  
  useEffect(() => {
    const t = setTimeout(() => {
      if (innerVal !== value) {
        onDebounce(innerVal);
      }
    }, 150);
    return () => clearTimeout(t);
  }, [innerVal, onDebounce, value]);

  return (
    <input
      type={type}
      value={innerVal}
      onChange={e => setInnerVal(e.target.value)}
      className={className}
      placeholder={placeholder}
      {...props}
    />
  );
};

interface DebouncedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  onDebounce: (val: string) => void;
  value: string;
}

const DebouncedTextarea: React.FC<DebouncedTextareaProps> = ({ value, onDebounce, className, placeholder, ...props }) => {
  const [innerVal, setInnerVal] = useState(value);
  useEffect(() => {
    setInnerVal(value);
  }, [value]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (innerVal !== value) {
        onDebounce(innerVal);
      }
    }, 150);
    return () => clearTimeout(t);
  }, [innerVal, onDebounce, value]);

  return (
    <textarea
      value={innerVal}
      onChange={e => setInnerVal(e.target.value)}
      className={className}
      placeholder={placeholder}
      {...props}
    />
  );
};

const compressImage = (base64Str: string, maxWidth = 600, maxHeight = 600, quality = 0.50): Promise<string> => {
  return new Promise((resolve) => {
    if (!base64Str || !base64Str.startsWith("data:image/")) {
      resolve(base64Str);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width <= maxWidth && height <= maxHeight && base64Str.length < 150000) {
        resolve(base64Str);
        return;
      }

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      } else {
        resolve(base64Str);
      }
    };
    img.onerror = () => {
      resolve(base64Str);
    };
  });
};

const handleMultipleFiles = (files: FileList | null, onLoaded: (newPhotos: string[]) => void) => {
  if (!files) return;
  const promises = Array.from(files).map((file) => {
    return new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        const rawBase64 = evt.target?.result as string;
        try {
          const minified = await compressImage(rawBase64);
          resolve(minified);
        } catch {
          resolve(rawBase64);
        }
      };
      reader.readAsDataURL(file);
    });
  });
  Promise.all(promises).then((results) => {
    onLoaded(results);
  });
};

// Helper to convert OKLCH color strings (e.g. oklch(0.6 0.15 120)) anywhere in strings to standard rgb/rgba to prevent html2canvas crashes
const convertOklchToRgb = (colorStr: string): string => {
  if (typeof colorStr !== "string") return colorStr;
  if (!colorStr.includes("oklch")) return colorStr;

  try {
    // Matches oklch(L C H) or oklch(L C H / A)
    return colorStr.replace(/oklch\(\s*([^()]+)\)/gi, (match, content) => {
      // Normalize space around slash to make splitting simple
      const normalizedContent = content.replace(/\s*\/\s*/g, " / ");
      const parts = normalizedContent.trim().split(/[\s,]+/);
      if (parts.length < 3) return match;

      const lVal = parts[0];
      const cVal = parts[1];
      const hVal = parts[2];
      let aVal = undefined;

      if (parts.length > 3) {
        if (parts[3] === "/") {
          aVal = parts[4];
        } else {
          aVal = parts[3];
        }
      }

      let l = parseFloat(lVal);
      if (lVal.includes("%")) l = l / 100;

      const c = parseFloat(cVal);
      const h = parseFloat(hVal);

      let a = 1;
      if (aVal) {
        a = parseFloat(aVal);
        if (aVal.includes("%")) a = a / 100;
      }

      // If parsing fails, return a safe fallback gray color instead of causing NaN in color codes
      if (isNaN(l) || isNaN(c) || isNaN(h)) {
        return "rgb(128, 128, 128)";
      }

      // Convert OKLCH to sRGB math formulas
      const hRad = (h * Math.PI) / 180;
      const a_ = c * Math.cos(hRad);
      const b_ = c * Math.sin(hRad);

      const l_ = l + 0.3963377774 * a_ + 0.2158037573 * b_;
      const m_ = l - 0.1055613458 * a_ - 0.0638541167 * b_;
      const s_ = l - 0.0894841775 * a_ - 1.2914855414 * b_;

      const l3 = l_ * l_ * l_;
      const m3 = m_ * m_ * m_;
      const s3 = s_ * s_ * s_;

      const rL = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
      const gL = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
      const bL = -0.0041960863 * l3 - 0.7034186149 * m3 + 1.7076147012 * s3;

      const f = (x: number) => {
        if (isNaN(x)) return 0;
        if (x <= 0.0031308) return Math.max(0, 12.92 * x);
        const raised = Math.pow(Math.max(0, x), 1 / 2.4);
        return isNaN(raised) ? 0 : 1.055 * raised - 0.055;
      };

      const r = Math.max(0, Math.min(255, Math.round(f(rL) * 255)));
      const g = Math.max(0, Math.min(255, Math.round(f(gL) * 255)));
      const b = Math.max(0, Math.min(255, Math.round(f(bL) * 255)));

      if (isNaN(r) || isNaN(g) || isNaN(b)) {
        return "rgb(128, 128, 128)";
      }

      return a === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a})`;
    });
  } catch (e) {
    console.error("Error converting OKLCH color string", e);
    return colorStr;
  }
};

// Recursive helper to traverse and replace oklch definitions inside all active styles, style tag text, inline styles and custom variables
const convertStyleSheetsOklchToRgb = () => {
  // 1. First, replace all oklch occurrences in local <style> tag texts
  try {
    document.querySelectorAll("style").forEach((styleEl: any) => {
      if (styleEl.textContent && styleEl.textContent.includes("oklch")) {
        styleEl.textContent = convertOklchToRgb(styleEl.textContent);
      }
    });
  } catch (styleErr) {
    console.warn("Could not patch <style> elements text directly", styleErr);
  }

  // 2. Second, replace oklch occurrences in elements with inline style attributes
  try {
    document.querySelectorAll("[style]").forEach((el: any) => {
      const styleAttr = el.getAttribute("style");
      if (styleAttr && styleAttr.includes("oklch")) {
        el.setAttribute("style", convertOklchToRgb(styleAttr));
      }
    });
  } catch (inlineErr) {
    console.warn("Could not patch inline styles directly", inlineErr);
  }

  // 3. Third, traverse stylesheet rules (for rules loaded or compiled dynamically)
  const processRules = (rules: CSSRuleList) => {
    for (let j = 0; j < rules.length; j++) {
      const rule = rules[j];
      try {
        if (rule.cssText && rule.cssText.includes("oklch")) {
          if ((rule as CSSStyleRule).style) {
            const style = (rule as CSSStyleRule).style;
            for (let k = 0; k < style.length; k++) {
              const prop = style[k];
              const val = style.getPropertyValue(prop);
              if (val && val.includes("oklch")) {
                const cleanedColor = convertOklchToRgb(val);
                style.setProperty(prop, cleanedColor);
              }
            }
          }
          // If it's a media, support or grouped rule, process children recursively
          if ((rule as any).cssRules) {
            processRules((rule as any).cssRules);
          }
        }
      } catch (e) {
        // Individual rules might be cross-origin or fail, continue graciously
      }
    }
  };

  try {
    for (let i = 0; i < document.styleSheets.length; i++) {
      const sheet = document.styleSheets[i];
      try {
        const rules = sheet.cssRules || sheet.rules;
        if (!rules) continue;
        processRules(rules);
      } catch (sheetError) {
        // Ignore cross-origin stylesheet security restrictions
      }
    }
  } catch (e) {
    console.error("Error patching stylesheets:", e);
  }
};

let originalGetComputedStyle: any = null;

const enableOklchPatch = () => {
  if (originalGetComputedStyle) return;
  originalGetComputedStyle = window.getComputedStyle;
  
  const customGetComputedStyle = function (el: Element, pseudo?: string) {
    if (!el) return originalGetComputedStyle.call(window, el, pseudo);
    try {
      const style = originalGetComputedStyle.call(window, el, pseudo);
      if (!style) return style;
      return new Proxy(style, {
        get(target: any, prop: string | symbol) {
          try {
            if (prop === "getPropertyValue") {
              return function(propertyName: string) {
                try {
                  const val = target.getPropertyValue(propertyName);
                  if (typeof val === "string" && val.includes("oklch")) {
                    return convertOklchToRgb(val);
                  }
                  return val;
                } catch (e) {
                  return "";
                }
              };
            }
            const val = target[prop];
            if (typeof prop === "string" && typeof val === "string" && val.includes("oklch")) {
              return convertOklchToRgb(val);
            }
            if (typeof val === "function") {
              return val.bind(target);
            }
            return val;
          } catch (getErr) {
            return undefined;
          }
        }
      }) as any;
    } catch (e) {
      return originalGetComputedStyle.call(window, el, pseudo);
    }
  };

  window.getComputedStyle = customGetComputedStyle;
  if (window.document.defaultView) {
    window.document.defaultView.getComputedStyle = customGetComputedStyle;
  }
};

const disableOklchPatch = () => {
  if (!originalGetComputedStyle) return;
  window.getComputedStyle = originalGetComputedStyle;
  if (window.document.defaultView) {
    window.document.defaultView.getComputedStyle = originalGetComputedStyle;
  }
  originalGetComputedStyle = null;
};

const safeSetLocalStorage = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    console.warn(`[localStorage] No se pudo guardar la clave "${key}" debido a límites de cuota/capacidad o restricciones del navegador:`, e);
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        const slim = parsed.map((item: any) => {
          if (item && item.foto && typeof item.foto === "string" && item.foto.length > 500) {
            return { ...item, foto: "" };
          }
          return item;
        });
        localStorage.setItem(key, JSON.stringify(slim));
        return true;
      }
    } catch (err) {}
    return false;
  }
};

const BIOSEGURIDAD_SECTIONS = [
  {
    id: "A",
    title: "A) NORMAS DE HIGIENE",
    items: [
      { id: "A1", text: "Se evidencia consumo de alimentos en el área de trabajo." },
      { id: "A2", text: "Se visualizan efectos personales en el área." },
      { id: "A3", text: "Cuentan con insumos para el correcto lavado de manos" },
      { id: "A4", text: "El área está limpia" },
      { id: "A5", text: "El área se ventila" }
    ]
  },
  {
    id: "B",
    title: "B) USO CORRECTO DE EPIs",
    items: [
      { id: "B1", text: "Cuentan con guardapolvos" },
      { id: "B2", text: "Cuentan con guantes suficientes" },
      { id: "B3", text: "Cuentan con máscaras N95" },
      { id: "B4", text: "El guardapolvo no sale del área de trabajo" }
    ]
  },
  {
    id: "C",
    title: "C) CIRCULACIÓN",
    items: [
      { id: "C1", text: "Existe acceso restringido a áreas de trabajo" },
      { id: "C2", text: "Las puertas y ventanas pueden cerrarse de forma segura" },
      { id: "C3", text: "El transporte de muestras se realiza de acuerdo con las recomendaciones" },
      { id: "C4", text: "Existen registros de envío de muestras" }
    ]
  },
  {
    id: "D",
    title: "D) SEGREGACIÓN DE RESIDUOS",
    items: [
      { id: "D1", text: "Cuentan con insumos para la correcta segregación de residuos" },
      { id: "D2", text: "Existe un protocolo de segregación y disposición de residuos" },
      { id: "D3", text: "El laboratorio se higieniza" },
      { id: "D4", text: "Cuentan con kit para casos de derrame" }
    ]
  },
  {
    id: "E",
    title: "E) SEGURIDAD EN EL TRABAJO",
    items: [
      { id: "E1", text: "Cuentan con botiquín de primeros auxilios" },
      { id: "E2", text: "Cuentan con números de teléfonos útiles para casos de urgencia" },
      { id: "E3", text: "Cuentan con extintores" },
      { id: "E4", text: "Las salidas de emergencia están despejadas" },
      { id: "E5", text: "Cuentan con cuaderno de registros de eventos adversos" }
    ]
  }
];

export default function App() {
  const JULIO_STANDARD_PLAN: ChecklistMensualItem[] = [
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

  // Session / Authentication state
  const [usuarioActivo, setUsuarioActivo] = useState<{ usuario: string; nombre: string } | null>(() => {
    const saved = localStorage.getItem("fc_usuario_activo");
    return saved ? JSON.parse(saved) : null;
  });
  
  const isUsuarioRestringido = usuarioActivo?.usuario?.toLowerCase() === "gladys" || 
                               usuarioActivo?.usuario?.toLowerCase() === "anneli" ||
                               usuarioActivo?.nombre?.toLowerCase() === "gladys" ||
                               usuarioActivo?.nombre?.toLowerCase() === "anneli";
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState(false);

  // Module state: 'selection' | 'seguridad' | 'salud'
  const [moduloActivo, setModuloActivo] = useState<"selection" | "seguridad" | "salud">("selection");

  // Global Date Filter in Seguridad module
  const [fechaGlobal, setFechaGlobal] = useState(() => getLocalDateString());

  // Locking reference to avoid overlapping fetches on slow mobile networks
  const isFetchingRef = useRef(false);
  const isSyncingLocalItemsRef = useRef(false);

  // Shared application raw lists from Backend APIs
  const [actividades, setActividades] = useState<Actividad[]>(() => {
    const cached = localStorage.getItem("fc_cache_actividades");
    const local = localStorage.getItem("fc_local_actividades");
    let items: Actividad[] = [];
    if (cached) { try { items = JSON.parse(cached); } catch (e) {} }
    if (!Array.isArray(items)) items = [];
    if (local) {
      try {
        const localArr = JSON.parse(local);
        if (Array.isArray(localArr)) {
          const map = new Map<string, Actividad>();
          items.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          localArr.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          items = Array.from(map.values());
        }
      } catch (e) {}
    }
    return items;
  });

  const [desvios, setDesvios] = useState<Desvio[]>(() => {
    const cached = localStorage.getItem("fc_cache_desvios");
    const local = localStorage.getItem("fc_local_desvios");
    let items: Desvio[] = [];
    if (cached) { try { items = JSON.parse(cached); } catch (e) {} }
    if (!Array.isArray(items)) items = [];
    if (local) {
      try {
        const localArr = JSON.parse(local);
        if (Array.isArray(localArr)) {
          const map = new Map<string, Desvio>();
          items.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          localArr.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          items = Array.from(map.values());
        }
      } catch (e) {}
    }
    return items;
  });

  const [saludRegistros, setSaludRegistros] = useState<SaludRegistro[]>(() => {
    const cached = localStorage.getItem("fc_cache_salud_registros");
    const local = localStorage.getItem("fc_local_salud_registros");
    let items: SaludRegistro[] = [];
    if (cached) { try { items = JSON.parse(cached); } catch (e) {} }
    if (!Array.isArray(items)) items = [];
    if (local) {
      try {
        const localArr = JSON.parse(local);
        if (Array.isArray(localArr)) {
          const map = new Map<string, SaludRegistro>();
          items.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          localArr.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          items = Array.from(map.values());
        }
      } catch (e) {}
    }
    return items;
  });

  const [empleados, setEmpleados] = useState<Empleado[]>(() => {
    const cached = localStorage.getItem("fc_cache_empleados");
    if (cached) { try { const p = JSON.parse(cached); if (Array.isArray(p)) return p; } catch (e) {} }
    return [];
  });

  const [observacionesDia, setObservacionesDia] = useState(() => {
    return localStorage.getItem("fc_cache_observaciones_dia") || "";
  });

  const [checklistMensual, setChecklistMensual] = useState<ChecklistMensualItem[]>(() => {
    const cached = localStorage.getItem("fc_cache_checklist_mensual");
    const local = localStorage.getItem("fc_local_checklist_mensual");
    let items: ChecklistMensualItem[] = [];
    if (cached) { try { items = JSON.parse(cached); } catch (e) {} }
    if (!Array.isArray(items)) items = [];
    if (local) {
      try {
        const localArr = JSON.parse(local);
        if (Array.isArray(localArr)) {
          const map = new Map<string, ChecklistMensualItem>();
          items.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          localArr.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          items = Array.from(map.values());
        }
      } catch (e) {}
    }
    return items.length > 0 ? items : JULIO_STANDARD_PLAN;
  });

  const [checklistMensualMonthFilter, setChecklistMensualMonthFilter] = useState("2026-07");
  const [checklistMensualViewTab, setChecklistMensualViewTab] = useState<"excel" | "pdf" | "bioseguridad">("excel");
  const [showChecklistMensualFormModal, setShowChecklistMensualFormModal] = useState(false);
  const [checklistMensualEditItem, setChecklistMensualEditItem] = useState<ChecklistMensualItem | null>(null);
  const [newCmFecha, setNewCmFecha] = useState("2026-07-01");
  const [newCmResponsable, setNewCmResponsable] = useState("");

  // Bioseguridad Checklist (FOR-802-04) States
  const [bioseguridadList, setBioseguridadList] = useState<BioseguridadChecklist[]>(() => {
    const cached = localStorage.getItem("fc_cache_bioseguridad");
    const local = localStorage.getItem("fc_local_bioseguridad");
    let items: BioseguridadChecklist[] = [];
    if (cached) { try { items = JSON.parse(cached); } catch (e) {} }
    if (!Array.isArray(items)) items = [];
    if (local) {
      try {
        const localArr = JSON.parse(local);
        if (Array.isArray(localArr)) {
          const map = new Map<string, BioseguridadChecklist>();
          items.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          localArr.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          items = Array.from(map.values());
        }
      } catch (e) {}
    }
    return items;
  });

  const [showBioseguridadModal, setShowBioseguridadModal] = useState(false);
  const [bioseguridadEditItem, setBioseguridadEditItem] = useState<BioseguridadChecklist | null>(null);
  const [bioFecha, setBioFecha] = useState(() => getLocalDateString());
  const [bioResponsable, setBioResponsable] = useState("");
  const [bioObservaciones, setBioObservaciones] = useState("");
  const [bioRespuestas, setBioRespuestas] = useState<{ [itemKey: string]: "CUMPLE" | "NO_CUMPLE" }>({});
  const [printBioseguridadTarget, setPrintBioseguridadTarget] = useState<BioseguridadChecklist | null>(null);
  const [newCmArea, setNewCmArea] = useState("");

  // Inspecciones de Seguridad de SSO States
  const [inspecciones, setInspecciones] = useState<InspeccionChecklist[]>(() => {
    const cached = localStorage.getItem("fc_cache_inspecciones");
    const local = localStorage.getItem("fc_local_inspecciones");
    let items: InspeccionChecklist[] = [];
    if (cached) { try { items = JSON.parse(cached); } catch (e) {} }
    if (!Array.isArray(items)) items = [];
    if (local) {
      try {
        const localArr = JSON.parse(local);
        if (Array.isArray(localArr)) {
          const map = new Map<string, InspeccionChecklist>();
          items.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          localArr.forEach(x => { if (x && x.id) map.set(String(x.id), x); });
          items = Array.from(map.values());
        }
      } catch (e) {}
    }
    return items;
  });
  const [showInspeccionChoiceModal, setShowInspeccionChoiceModal] = useState(false);
  const [showChecklistModal, setShowChecklistModal] = useState(false);
  const [showViewChecklistModal, setShowViewChecklistModal] = useState(false);
  const [selectedChecklistForView, setSelectedChecklistForView] = useState<InspeccionChecklist | null>(null);

  // Form states for new Checklist
  const [checklistFecha, setChecklistFecha] = useState(() => getLocalDateString());
  const [checklistSector, setChecklistSector] = useState("");
  const [checklistTecnico, setChecklistTecnico] = useState("");
  const [checklistObservaciones, setChecklistObservaciones] = useState("");
  const [checklistRespuestas, setChecklistRespuestas] = useState<{ [itemKey: string]: "SI" | "NO" | "N/A" }>({});
  const [checklistDesviosAsociados, setChecklistDesviosAsociados] = useState<{ [itemKey: string]: string }>({});
  const [checklistActiveItemForDesvio, setChecklistActiveItemForDesvio] = useState<string | null>(null);
  const [checklistTipoInspeccion, setChecklistTipoInspeccion] = useState<"produccion" | "externo">("produccion");
  const [checklistTipoTrabajoExterno, setChecklistTipoTrabajoExterno] = useState<string>("Construcción");
  const [checklistFoto, setChecklistFoto] = useState("");
  const [viewChecklistActiveItemForDesvio, setViewChecklistActiveItemForDesvio] = useState<{ inspectionId: number; itemKey: string; } | null>(null);
  const [inspeccionTab, setInspeccionTab] = useState<"desvios" | "checklists">("desvios");

  // Ambulance register states
  const [showAmbulanciaModal, setShowAmbulanciaModal] = useState(false);
  const [showViewAmbulanciaModal, setShowViewAmbulanciaModal] = useState(false);
  const [ambulanciaFecha, setAmbulanciaFecha] = useState(() => getLocalDateString());
  const [ambulanciaTurno, setAmbulanciaTurno] = useState("Mañana");
  const [ambulanciaVehiculo, setAmbulanciaVehiculo] = useState("Ambulancia");
  const [ambulanciaChapa, setAmbulanciaChapa] = useState("AAUD 717");
  const [ambulanciaHabilitacionAlDia, setAmbulanciaHabilitacionAlDia] = useState<"SI" | "NO">("SI");
  const [ambulanciaFechaVencimientoHabilitacion, setAmbulanciaFechaVencimientoHabilitacion] = useState("2026-12-31");
  const [ambulanciaKilometraje, setAmbulanciaKilometraje] = useState("");
  const [ambulanciaCombustible, setAmbulanciaCombustible] = useState<"1/4" | "1/2" | "3/4" | "FULL" | "">("FULL");
  const [ambulanciaLuces, setAmbulanciaLuces] = useState({
    baja: false,
    alta: false,
    buscahuella: false,
    stop: false,
    cabinaFrontal: false,
    cabinaPosterior: false,
    barraFrontal: false,
    barraPosterior: false,
    sirenaVolumen: false,
    sirenaSonido: false,
  });
  const [ambulanciaAire, setAmbulanciaAire] = useState({
    frontal: false,
    cabinaPosterior: false,
    extractor: false,
  });
  const [ambulanciaRadio, setAmbulanciaRadio] = useState("");
  const [ambulanciaNeumaticos, setAmbulanciaNeumaticos] = useState("");
  const [ambulanciaBateria, setAmbulanciaBateria] = useState("");
  const [ambulanciaObservaciones, setAmbulanciaObservaciones] = useState("");
  const [ambulanciaDetallesObservados, setAmbulanciaDetallesObservados] = useState("");
  const [ambulanciaResponsable, setAmbulanciaResponsable] = useState("");
  const [ambulanciaFoto, setAmbulanciaFoto] = useState("");

  // Sub-page state in Seguridad module
  const [seguridadPage, setSeguridadPage] = useState<"inicio" | "actividades" | "desvios" | "ambulancia" | "resumen" | "informes" | "config" | "acerca" | "checklist_mensual">("inicio");
  const [filtroDesvios, setFiltroDesvios] = useState<"todos" | "Pendiente" | "Solucionado">("todos");
  const [filtroAmbulanciaResp, setFiltroAmbulanciaResp] = useState("");
  const [filtroAmbulanciaVehiculo, setFiltroAmbulanciaVehiculo] = useState("");
  const [filtroAmbulanciaHabilitacion, setFiltroAmbulanciaHabilitacion] = useState("TODOS");

  // Modals inside Seguridad module
  const [showActividadModal, setShowActividadModal] = useState(false);
  const [showDesvioModal, setShowDesvioModal] = useState(false);
  const [editingActividadId, setEditingActividadId] = useState<number | null>(null);
  const [editingDesvioId, setEditingDesvioId] = useState<number | null>(null);

  // Forms states for additions
  const [newActFecha, setNewActFecha] = useState(() => getLocalDateString());
  const [newActHora, setNewActHora] = useState(() => new Date().toTimeString().slice(0, 5));
  const [newActTexto, setNewActTexto] = useState("");
  const [newActArea, setNewActArea] = useState("");
  const [newActFoto, setNewActFoto] = useState("");

  const [newDesFecha, setNewDesFecha] = useState(() => getLocalDateString());
  const [newDesNumero, setNewDesNumero] = useState("");
  const [newDesArea, setNewDesArea] = useState("");
  const [newDesTipo, setNewDesTipo] = useState("Condición insegura");
  const [newDesResp, setNewDesResp] = useState("");
  const [newDesRespList, setNewDesRespList] = useState<{ nombre: string; tarea: string; fecha?: string }[]>([{ nombre: "", tarea: "", fecha: "" }]);
  const [newDesPrioridad, setNewDesPrioridad] = useState("Moderado");
  const [newDesFechaLimite, setNewDesFechaLimite] = useState("");
  const [newDesDesc, setNewDesDesc] = useState("");
  const [newDesRiesgos, setNewDesRiesgos] = useState("");
  const [newDesSol, setNewDesSol] = useState("");
  const [newDesObs, setNewDesObs] = useState("");
  const [newDesFoto, setNewDesFoto] = useState("");
  const [newDesEstado, setNewDesEstado] = useState<"Pendiente" | "Solucionado">("Pendiente");
  const [newDesResolucion, setNewDesResolucion] = useState("");
  const [newDesFotoResolucion, setNewDesFotoResolucion] = useState("");
  const [newDesFechaResolucion, setNewDesFechaResolucion] = useState("");

  // Salud Ocupacional (Salud) states
  const [saludBuscarQuery, setSaludBuscarQuery] = useState("");
  const [saludColabSeleccionado, setSaludColabSeleccionado] = useState<Empleado | null>(null);
  const [showResumenSaludPanel, setShowResumenSaludPanel] = useState(false);
  const [resumenSaludPeriodo, setResumenSaludPeriodo] = useState<"semanal" | "mensual" | "anual" | "todo">("mensual");
  
  // Alarms Modal
  const [showAlarmaModal, setShowAlarmaModal] = useState(false);
  const [showAlarmaSeguridadModal, setShowAlarmaSeguridadModal] = useState(false);

  // Lightbox & Solving state
  const [activeLightboxImg, setActiveLightboxImg] = useState<string | null>(null);
  const [solvingDesvioId, setSolvingDesvioId] = useState<number | null>(null);
  const [solvingText, setSolvingText] = useState("");
  const [solvingFoto, setSolvingFoto] = useState("");
  const [solvingFecha, setSolvingFecha] = useState("");
  const [solvingObs, setSolvingObs] = useState("");

  // New Salud Consulta Form
  const [saludFecha, setSaludFecha] = useState(() => getLocalDateString());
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
  const [resumenSeguridadPeriodo, setResumenSeguridadPeriodo] = useState<"semanal" | "mensual" | "anual">("mensual");
  const [printResumenType, setPrintResumenType] = useState<"semanal" | "mensual" | "anual" | null>(null);
  const [printPlanificacionMonth, setPrintPlanificacionMonth] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [printDesvioAcciones, setPrintDesvioAcciones] = useState<{ accion: string, fecha: string, responsable: string }[]>([]);

  // Custom dialogs for iframe-safety
  const [customConfirm, setCustomConfirm] = useState<{
    show: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    show: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  const [customAlert, setCustomAlert] = useState<{
    show: boolean;
    title: string;
    message: string;
  }>({
    show: false,
    title: "",
    message: "",
  });

  const triggerConfirm = (title: string, message: string, onConfirm: () => void) => {
    setCustomConfirm({
      show: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setCustomConfirm(prev => ({ ...prev, show: false }));
      }
    });
  };

  const triggerAlert = (title: string, message: string) => {
    setCustomAlert({
      show: true,
      title,
      message
    });
  };

  useEffect(() => {
    if (printDesvioTarget) {
      // Parse multi-responsibles with tasks and date: "Juan Perez (Colocar barandas | 02/06/2026)"
      const parsedList = printDesvioTarget.resp 
        ? splitResponsibles(printDesvioTarget.resp).map(str => {
            const match = str.trim().match(/^(.*?)\s*\((.*?)\)$/);
            if (match) {
              const inner = match[2].trim();
              const barIndex = inner.indexOf('|');
              if (barIndex !== -1) {
                const tarea = inner.slice(0, barIndex).trim();
                const fecha = inner.slice(barIndex + 1).trim();
                return { nombre: match[1].trim(), tarea, fecha };
              }
              return { nombre: match[1].trim(), tarea: inner, fecha: "" };
            }
            return { nombre: str.trim(), tarea: "", fecha: "" };
          }).filter(x => x.nombre)
        : [];

      if (parsedList.length > 0) {
        setPrintDesvioAcciones(
          parsedList.map(item => ({
            accion: item.tarea || printDesvioTarget.resolucion || "",
            fecha: item.fecha || printDesvioTarget.fechaResolucion || "",
            responsable: item.nombre
          }))
        );
      } else {
        setPrintDesvioAcciones([
          {
            accion: printDesvioTarget.resolucion || "",
            fecha: printDesvioTarget.fechaResolucion || "",
            responsable: printDesvioTarget.resp || ""
          }
        ]);
      }
    } else {
      setPrintDesvioAcciones([]);
    }
  }, [printDesvioTarget]);

  const addAccionCorrectivaRow = () => {
    setPrintDesvioAcciones(prev => [
      ...prev,
      {
        accion: "",
        fecha: printDesvioTarget?.fechaResolucion || "",
        responsable: printDesvioTarget?.resp || ""
      }
    ]);
  };

  const updateAccionRow = (index: number, field: 'accion' | 'fecha' | 'responsable', value: string) => {
    setPrintDesvioAcciones(prev => prev.map((item, idx) => {
      if (idx === index) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const removeAccionRow = (index: number) => {
    setPrintDesvioAcciones(prev => prev.filter((_, idx) => idx !== index));
  };

  // Fetch initial data from fullstack endpoints and poll for updates every 90 seconds for real-time sync across devices
  useEffect(() => {
    fetchData();
    convertStyleSheetsOklchToRgb();
    const intervalId = setInterval(() => {
      fetchData();
      convertStyleSheetsOklchToRgb();
    }, 90000); // Sincroniza cada 90 segundos para optimizar consumo en celulares
    return () => clearInterval(intervalId);
  }, []);

  // Listen to afterprint event to reset print targets to null
  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintDesvioTarget(null);
      setPrintFichaTarget(null);
      setPrintResumenType(null);
      setPrintBioseguridadTarget(null);
      setPrintPlanificacionMonth(null);
      setIsPreviewMode(false);
    };
    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, []);

  const syncLocalItemsToServer = async () => {
    if (isSyncingLocalItemsRef.current) return;
    isSyncingLocalItemsRef.current = true;
    try {
      // 1. Actividades
      const localActStr = localStorage.getItem("fc_local_actividades");
      if (localActStr) {
        let localAct = [];
        try { localAct = JSON.parse(localActStr); } catch (e) {}
        if (Array.isArray(localAct) && localAct.length > 0) {
          const remaining = [];
          for (const item of localAct) {
            try {
              const { localOnly, ...payload } = item;
              const res = await fetch("/api/actividades", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
              });
              if (!res.ok) {
                remaining.push(item);
              }
            } catch (e) {
              remaining.push(item);
            }
          }
          if (remaining.length !== localAct.length) {
            if (remaining.length === 0) {
              localStorage.removeItem("fc_local_actividades");
            } else {
              safeSetLocalStorage("fc_local_actividades", JSON.stringify(remaining));
            }
          }
        }
      }

      // 2. Desvios
      const localDesStr = localStorage.getItem("fc_local_desvios");
      if (localDesStr) {
        let localDes = [];
        try { localDes = JSON.parse(localDesStr); } catch (e) {}
        if (Array.isArray(localDes) && localDes.length > 0) {
          const remaining = [];
          for (const item of localDes) {
            try {
              const { localOnly, ...payload } = item;
              const res = await fetch("/api/desvios", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
              });
              if (!res.ok) {
                remaining.push(item);
              }
            } catch (e) {
              remaining.push(item);
            }
          }
          if (remaining.length !== localDes.length) {
            if (remaining.length === 0) {
              localStorage.removeItem("fc_local_desvios");
            } else {
              safeSetLocalStorage("fc_local_desvios", JSON.stringify(remaining));
            }
          }
        }
      }

      // 3. Inspecciones
      const localInspStr = localStorage.getItem("fc_local_inspecciones");
      if (localInspStr) {
        let localInsp = [];
        try { localInsp = JSON.parse(localInspStr); } catch (e) {}
        if (Array.isArray(localInsp) && localInsp.length > 0) {
          const remaining = [];
          for (const item of localInsp) {
            try {
              const { localOnly, ...payload } = item;
              const res = await fetch("/api/inspecciones", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
              });
              if (!res.ok) {
                remaining.push(item);
              }
            } catch (e) {
              remaining.push(item);
            }
          }
          if (remaining.length !== localInsp.length) {
            if (remaining.length === 0) {
              localStorage.removeItem("fc_local_inspecciones");
            } else {
              safeSetLocalStorage("fc_local_inspecciones", JSON.stringify(remaining));
            }
          }
        }
      }

      // 4. Salud Registros
      const localSaludStr = localStorage.getItem("fc_local_salud_registros");
      if (localSaludStr) {
        let localSalud = [];
        try { localSalud = JSON.parse(localSaludStr); } catch (e) {}
        if (Array.isArray(localSalud) && localSalud.length > 0) {
          const remaining = [];
          for (const item of localSalud) {
            try {
              const { localOnly, ...payload } = item;
              const res = await fetch("/api/salud/registros", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
              });
              if (!res.ok) {
                remaining.push(item);
              }
            } catch (e) {
              remaining.push(item);
            }
          }
          if (remaining.length !== localSalud.length) {
            if (remaining.length === 0) {
              localStorage.removeItem("fc_local_salud_registros");
            } else {
              safeSetLocalStorage("fc_local_salud_registros", JSON.stringify(remaining));
            }
          }
        }
      }

      // 5. Checklist Mensual
      const localCmStr = localStorage.getItem("fc_local_checklist_mensual");
      if (localCmStr) {
        let localCm = [];
        try { localCm = JSON.parse(localCmStr); } catch (e) {}
        if (Array.isArray(localCm) && localCm.length > 0) {
          const remaining = [];
          for (const item of localCm) {
            try {
              const res = await fetch("/api/checklist_mensual", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(item)
              });
              if (!res.ok) {
                remaining.push(item);
              }
            } catch (e) {
              remaining.push(item);
            }
          }
          if (remaining.length !== localCm.length) {
            if (remaining.length === 0) {
              localStorage.removeItem("fc_local_checklist_mensual");
            } else {
              safeSetLocalStorage("fc_local_checklist_mensual", JSON.stringify(remaining));
            }
          }
        }
      }

      // 5.5 Bioseguridad
      const localBioStr = localStorage.getItem("fc_local_bioseguridad");
      if (localBioStr) {
        let localBio = [];
        try { localBio = JSON.parse(localBioStr); } catch (e) {}
        if (Array.isArray(localBio) && localBio.length > 0) {
          const remaining = [];
          for (const item of localBio) {
            try {
              const { localOnly, ...payload } = item;
              const res = await fetch("/api/bioseguridad", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
              });
              if (!res.ok) {
                remaining.push(item);
              }
            } catch (e) {
              remaining.push(item);
            }
          }
          if (remaining.length !== localBio.length) {
            if (remaining.length === 0) {
              localStorage.removeItem("fc_local_bioseguridad");
            } else {
              safeSetLocalStorage("fc_local_bioseguridad", JSON.stringify(remaining));
            }
          }
        }
      }

      // 6. Observaciones Dia
      const localObs = localStorage.getItem("fc_local_observaciones_dia");
      if (localObs !== null) {
        try {
          const res = await fetch("/api/observaciones_dia", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ observacionesDia: localObs })
          });
          if (res.ok) {
            localStorage.removeItem("fc_local_observaciones_dia");
          }
        } catch (e) {}
      }
    } catch (err) {
      console.error("Error in syncLocalItemsToServer background task:", err);
    } finally {
      isSyncingLocalItemsRef.current = false;
    }
  };

  const fetchData = async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    try {
      // Intenta sincronizar cambios locales en segundo plano antes de traer lo último de la nube
      await syncLocalItemsToServer();
      // Fetch all APIs in parallel
      const [resAct, resDes, resSalud, resEmp, resInsp, resObs, resCm, resBio] = await Promise.all([
        fetch("/api/actividades").catch(() => null),
        fetch("/api/desvios").catch(() => null),
        fetch("/api/salud/registros").catch(() => null),
        fetch("/api/empleados").catch(() => null),
        fetch("/api/inspecciones").catch(() => null),
        fetch("/api/observaciones_dia").catch(() => null),
        fetch("/api/checklist_mensual").catch(() => null),
        fetch("/api/bioseguridad").catch(() => null)
      ]);

      // 1. Actividades
      const cachedActStr = localStorage.getItem("fc_cache_actividades");
      let cachedActList: any[] = [];
      if (cachedActStr) { try { cachedActList = JSON.parse(cachedActStr); } catch (e) {} }
      if (!Array.isArray(cachedActList)) cachedActList = [];

      let cloudAct: any[] = [];
      if (resAct && resAct.ok) {
        cloudAct = await resAct.json().catch(() => []);
        if (!Array.isArray(cloudAct)) cloudAct = [];
      }

      const localStrAct = localStorage.getItem("fc_local_actividades");
      let localAct: any[] = [];
      if (localStrAct) { try { localAct = JSON.parse(localStrAct); } catch (e) {} }
      if (!Array.isArray(localAct)) localAct = [];

      setActividades(prev => {
        const actMap = new Map<string, any>();
        cachedActList.forEach(item => { if (item && item.id) actMap.set(String(item.id), { ...item, fecha: normalizeDateStr(item.fecha) }); });
        cloudAct.forEach(item => { if (item && item.id) actMap.set(String(item.id), { ...item, fecha: normalizeDateStr(item.fecha) }); });
        localAct.forEach(item => { if (item && item.id) actMap.set(String(item.id), { ...item, localOnly: true, fecha: normalizeDateStr(item.fecha) }); });
        prev.forEach(item => { if (item && item.id) actMap.set(String(item.id), { ...item, fecha: normalizeDateStr(item.fecha) }); });

        const mergedAct = Array.from(actMap.values());
        if (mergedAct.length > 0) {
          safeSetLocalStorage("fc_cache_actividades", JSON.stringify(mergedAct));
        }
        return mergedAct.length > 0 ? mergedAct : prev;
      });

      // 2. Desvios
      const cachedDesStr = localStorage.getItem("fc_cache_desvios");
      let cachedDesList: any[] = [];
      if (cachedDesStr) { try { cachedDesList = JSON.parse(cachedDesStr); } catch (e) {} }
      if (!Array.isArray(cachedDesList)) cachedDesList = [];

      let cloudDes: any[] = [];
      if (resDes && resDes.ok) {
        cloudDes = await resDes.json().catch(() => []);
        if (!Array.isArray(cloudDes)) cloudDes = [];
      }

      const localStrDes = localStorage.getItem("fc_local_desvios");
      let localDes: any[] = [];
      if (localStrDes) { try { localDes = JSON.parse(localStrDes); } catch (e) {} }
      if (!Array.isArray(localDes)) localDes = [];

      setDesvios(prev => {
        const desMap = new Map<string, any>();
        cachedDesList.forEach(item => { if (item && item.id) desMap.set(String(item.id), item); });
        cloudDes.forEach(item => { if (item && item.id) desMap.set(String(item.id), item); });
        localDes.forEach(item => { if (item && item.id) desMap.set(String(item.id), { ...item, localOnly: true }); });
        prev.forEach(item => { if (item && item.id) desMap.set(String(item.id), item); });

        const mergedDes = Array.from(desMap.values());
        if (mergedDes.length > 0) {
          safeSetLocalStorage("fc_cache_desvios", JSON.stringify(mergedDes));
        }
        return mergedDes;
      });

      // 3. Salud Registros
      const cachedSaludStr = localStorage.getItem("fc_cache_salud_registros");
      let cachedSaludList: any[] = [];
      if (cachedSaludStr) { try { cachedSaludList = JSON.parse(cachedSaludStr); } catch (e) {} }
      if (!Array.isArray(cachedSaludList)) cachedSaludList = [];

      let cloudSalud: any[] = [];
      if (resSalud && resSalud.ok) {
        cloudSalud = await resSalud.json().catch(() => []);
        if (!Array.isArray(cloudSalud)) cloudSalud = [];
      }

      const localStrSalud = localStorage.getItem("fc_local_salud_registros");
      let localSalud: any[] = [];
      if (localStrSalud) { try { localSalud = JSON.parse(localStrSalud); } catch (e) {} }
      if (!Array.isArray(localSalud)) localSalud = [];

      setSaludRegistros(prev => {
        const saludMap = new Map<string, any>();
        cachedSaludList.forEach(item => { if (item && item.id) saludMap.set(String(item.id), item); });
        cloudSalud.forEach(item => { if (item && item.id) saludMap.set(String(item.id), item); });
        localSalud.forEach(item => { if (item && item.id) saludMap.set(String(item.id), { ...item, localOnly: true }); });
        prev.forEach(item => { if (item && item.id) saludMap.set(String(item.id), item); });

        const mergedSalud = Array.from(saludMap.values());
        if (mergedSalud.length > 0) {
          safeSetLocalStorage("fc_cache_salud_registros", JSON.stringify(mergedSalud));
        }
        return mergedSalud;
      });

      // 4. Empleados
      if (resEmp && resEmp.ok) {
        const listEmp = await resEmp.json().catch(() => []);
        setEmpleados(listEmp);
        safeSetLocalStorage("fc_cache_empleados", JSON.stringify(listEmp));
      } else {
        const cachedStr = localStorage.getItem("fc_cache_empleados");
        if (cachedStr) {
          try { setEmpleados(JSON.parse(cachedStr)); } catch (e) {}
        }
      }

      // 5. Inspecciones
      const cachedInspStr = localStorage.getItem("fc_cache_inspecciones");
      let cachedInspList: any[] = [];
      if (cachedInspStr) { try { cachedInspList = JSON.parse(cachedInspStr); } catch (e) {} }
      if (!Array.isArray(cachedInspList)) cachedInspList = [];

      let cloudInsp: any[] = [];
      if (resInsp && resInsp.ok) {
        cloudInsp = await resInsp.json().catch(() => []);
        if (!Array.isArray(cloudInsp)) cloudInsp = [];
      }

      const localStrInsp = localStorage.getItem("fc_local_inspecciones");
      let localInsp: any[] = [];
      if (localStrInsp) { try { localInsp = JSON.parse(localStrInsp); } catch (e) {} }
      if (!Array.isArray(localInsp)) localInsp = [];

      setInspecciones(prev => {
        const inspMap = new Map<string, any>();
        cachedInspList.forEach(item => { if (item && item.id) inspMap.set(String(item.id), item); });
        cloudInsp.forEach(item => { if (item && item.id) inspMap.set(String(item.id), item); });
        localInsp.forEach(item => { if (item && item.id) inspMap.set(String(item.id), { ...item, localOnly: true }); });
        prev.forEach(item => { if (item && item.id) inspMap.set(String(item.id), item); });

        const mergedInsp = Array.from(inspMap.values());
        if (mergedInsp.length > 0) {
          safeSetLocalStorage("fc_cache_inspecciones", JSON.stringify(mergedInsp));
        }
        return mergedInsp;
      });

      // 6. Observaciones de dia
      if (resObs && resObs.ok) {
        const body = await resObs.json().catch(() => ({}));
        setObservacionesDia(body.observacionesDia || "");
        safeSetLocalStorage("fc_cache_observaciones_dia", body.observacionesDia || "");
      } else {
        const cachedStr = localStorage.getItem("fc_cache_observaciones_dia");
        if (cachedStr !== null) setObservacionesDia(cachedStr);
      }

      // 7. Checklist Mensual
      let cloudCm = [];
      if (resCm && resCm.ok) {
        cloudCm = await resCm.json().catch(() => []);
      }

      const cachedCmStr = localStorage.getItem("fc_cache_checklist_mensual");
      let localCmList = [];
      if (cachedCmStr) {
        try {
          localCmList = JSON.parse(cachedCmStr);
        } catch (e) {}
      }
      if (!Array.isArray(localCmList)) localCmList = [];

      setChecklistMensual(prev => {
        const baseCm = cloudCm.length > 0 ? [...cloudCm] : [...JULIO_STANDARD_PLAN];
        const cmMap = new Map();
        baseCm.forEach(item => {
          if (item && item.id) cmMap.set(String(item.id), item);
        });

        localCmList.forEach((item: any) => {
          if (item && item.id) {
            const idStr = String(item.id);
            if (!cmMap.has(idStr)) {
              cmMap.set(idStr, item);
            } else {
              const existing = cmMap.get(idStr);
              let useLocal = false;
              if (item.verificado && !existing.verificado) {
                useLocal = true;
              } else if (JSON.stringify(item).length > JSON.stringify(existing).length) {
                useLocal = true;
              }
              if (useLocal) {
                cmMap.set(idStr, item);
              }
            }
          }
        });

        prev.forEach((item: any) => {
          if (item && item.id) {
            const idStr = String(item.id);
            if (!cmMap.has(idStr) || item.verificado) {
              cmMap.set(idStr, item);
            }
          }
        });

        const mergedCm = Array.from(cmMap.values());
        safeSetLocalStorage("fc_cache_checklist_mensual", JSON.stringify(mergedCm));
        return mergedCm;
      });

      // 8. Bioseguridad
      const cachedBioStr = localStorage.getItem("fc_cache_bioseguridad");
      let cachedBioList: any[] = [];
      if (cachedBioStr) { try { cachedBioList = JSON.parse(cachedBioStr); } catch (e) {} }
      if (!Array.isArray(cachedBioList)) cachedBioList = [];

      let cloudBio: any[] = [];
      if (resBio && resBio.ok) {
        cloudBio = await resBio.json().catch(() => []);
        if (!Array.isArray(cloudBio)) cloudBio = [];
      }

      const localStrBio = localStorage.getItem("fc_local_bioseguridad");
      let localBio: any[] = [];
      if (localStrBio) { try { localBio = JSON.parse(localStrBio); } catch (e) {} }
      if (!Array.isArray(localBio)) localBio = [];

      setBioseguridadList(prev => {
        const bioMap = new Map<string, any>();
        cachedBioList.forEach(item => { if (item && item.id) bioMap.set(String(item.id), item); });
        cloudBio.forEach(item => { if (item && item.id) bioMap.set(String(item.id), item); });
        localBio.forEach(item => { if (item && item.id) bioMap.set(String(item.id), { ...item, localOnly: true }); });
        prev.forEach(item => { if (item && item.id) bioMap.set(String(item.id), item); });

        const mergedBio = Array.from(bioMap.values());
        if (mergedBio.length > 0) {
          safeSetLocalStorage("fc_cache_bioseguridad", JSON.stringify(mergedBio));
        }
        return mergedBio;
      });

    } catch (e) {
      console.error("Error fetching data in parallel, using cache fallback:", e);
      // Fallback cache logic
      const cachedAct = localStorage.getItem("fc_cache_actividades");
      const cachedDes = localStorage.getItem("fc_cache_desvios");
      const cachedSalud = localStorage.getItem("fc_cache_salud_registros");
      const cachedEmp = localStorage.getItem("fc_cache_empleados");
      const cachedInsp = localStorage.getItem("fc_cache_inspecciones");
      const cachedObs = localStorage.getItem("fc_cache_observaciones_dia");
      const cachedCm = localStorage.getItem("fc_cache_checklist_mensual");
      const cachedBio = localStorage.getItem("fc_cache_bioseguridad");

      if (cachedAct) {
        try {
          const list = JSON.parse(cachedAct);
          if (Array.isArray(list)) {
            setActividades(prev => {
              const map = new Map<string, any>();
              list.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              prev.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              return Array.from(map.values());
            });
          }
        } catch (err) {}
      }
      if (cachedDes) {
        try {
          const list = JSON.parse(cachedDes);
          if (Array.isArray(list)) {
            setDesvios(prev => {
              const map = new Map<string, any>();
              list.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              prev.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              return Array.from(map.values());
            });
          }
        } catch (err) {}
      }
      if (cachedSalud) {
        try {
          const list = JSON.parse(cachedSalud);
          if (Array.isArray(list)) {
            setSaludRegistros(prev => {
              const map = new Map<string, any>();
              list.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              prev.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              return Array.from(map.values());
            });
          }
        } catch (err) {}
      }
      if (cachedEmp) { try { setEmpleados(JSON.parse(cachedEmp)); } catch (err) {} }
      if (cachedInsp) {
        try {
          const list = JSON.parse(cachedInsp);
          if (Array.isArray(list)) {
            setInspecciones(prev => {
              const map = new Map<string, any>();
              list.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              prev.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              return Array.from(map.values());
            });
          }
        } catch (err) {}
      }
      if (cachedObs !== null) setObservacionesDia(cachedObs);
      if (cachedBio) {
        try {
          const list = JSON.parse(cachedBio);
          if (Array.isArray(list)) {
            setBioseguridadList(prev => {
              const map = new Map<string, any>();
              list.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              prev.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              return Array.from(map.values());
            });
          }
        } catch (err) {}
      }
      if (cachedCm) { 
        try { 
          const parsed = JSON.parse(cachedCm);
          if (Array.isArray(parsed)) {
            setChecklistMensual(prev => {
              const map = new Map<string, any>();
              parsed.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              prev.forEach(item => { if (item && item.id) map.set(String(item.id), item); });
              return Array.from(map.values());
            });
          } else {
            setChecklistMensual(JULIO_STANDARD_PLAN);
          }
        } catch (err) {
          setChecklistMensual(JULIO_STANDARD_PLAN);
        } 
      } else {
        setChecklistMensual(JULIO_STANDARD_PLAN);
        safeSetLocalStorage("fc_cache_checklist_mensual", JSON.stringify(JULIO_STANDARD_PLAN));
      }
    } finally {
      isFetchingRef.current = false;
    }
  };

  // Synchronize Google Sheets / Manual Refresh
  const actualizarDesdeSheets = async () => {
    try {
      const res = await fetch("/api/empleados"); // mock triggering update on file structure
      if (res.ok) {
        await fetchData();
        triggerAlert("Sincronización", "Sincronización con base de datos del servidor completada.");
      }
    } catch (e) {
      triggerAlert("Error de Conexión", "Error al conectar con la base de datos central.");
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = loginUser.trim().toLowerCase();
    const pass = loginPass.trim();
    const found = USUARIOS.find(u => u.usuario === user && u.clave === pass);
    if (found) {
      safeSetLocalStorage("fc_usuario_activo", JSON.stringify(found));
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
    safeSetLocalStorage("fc_cache_observaciones_dia", text);
    try {
      const res = await fetch("/api/observaciones_dia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ observacionesDia: text })
      });
      if (res.ok) {
        localStorage.removeItem("fc_local_observaciones_dia");
      } else {
        safeSetLocalStorage("fc_local_observaciones_dia", text);
      }
    } catch (e) {
      console.error(e);
      safeSetLocalStorage("fc_local_observaciones_dia", text);
    }
  };

  // Add / Edit / Delete for Actividad
  const handleAddActividad = async () => {
    if (!newActTexto.trim()) {
      triggerAlert("Campos requeridos", "Cargue una descripción para la actividad.");
      return;
    }
    const cleanFecha = normalizeDateStr(newActFecha) || normalizeDateStr(fechaGlobal) || getLocalDateString();
    const tempId = editingActividadId || Date.now();
    const payload = {
      id: tempId,
      fecha: cleanFecha,
      hora: newActHora || new Date().toTimeString().slice(0, 5),
      actividad: newActTexto,
      area: newActArea,
      foto: newActFoto
    };

    console.log("[DEBUG ACTIVIDAD GUARDAR] Guardando actividad:", {
      fechaGuardada: cleanFecha,
      horaGuardada: payload.hora,
      filtroFechaGlobalAntes: fechaGlobal,
      actividadTexto: newActTexto,
      tempId
    });

    const resetStates = () => {
      setNewActTexto("");
      setNewActArea("");
      setNewActFoto("");
      setEditingActividadId(null);
    };

    // 1. Unconditionally save to local list first (Offline-First!)
    const localStr = localStorage.getItem("fc_local_actividades");
    let localList: any[] = [];
    if (localStr) {
      try { localList = JSON.parse(localStr); } catch (ee){}
    }
    if (!Array.isArray(localList)) localList = [];
    const localItem = { ...payload, localOnly: true };
    // Filter out existing if we are editing
    localList = [localItem, ...localList.filter((x: any) => String(x.id) !== String(tempId))];
    safeSetLocalStorage("fc_local_actividades", JSON.stringify(localList));

    // 2. Instantly update the React State for maximum responsiveness!
    setActividades(prev => {
      const updated = [localItem, ...prev.filter(x => String(x.id) !== String(tempId))];
      safeSetLocalStorage("fc_cache_actividades", JSON.stringify(updated));
      return updated;
    });

    // 3. Update active date filter to match new activity date so it shows immediately
    setFechaGlobal(cleanFecha);

    // 4. Instantly close the modal and reset forms (Zero latency!)
    setShowActividadModal(false);
    resetStates();
    triggerAlert("Éxito", "La actividad ha sido guardada exitosamente.");

    // 5. Perform background server synchronization without blocking the UI
    (async () => {
      try {
        const url = editingActividadId ? `/api/actividades/${editingActividadId}` : "/api/actividades";
        const method = editingActividadId ? "PUT" : "POST";
        const res = await fetch(url, {
          method: method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const savedAct = await res.json().catch(() => ({ ...payload, id: tempId }));
          const serverCleanAct = {
            ...savedAct,
            id: savedAct.id || tempId,
            fecha: normalizeDateStr(savedAct.fecha) || cleanFecha
          };

          console.log("[DEBUG ACTIVIDAD BACKEND RESPUESTA] Servidor devolvió:", {
            savedAct: serverCleanAct,
            fechaServidor: serverCleanAct.fecha,
            filtroFechaGlobalActual: cleanFecha
          });

          // Server successfully accepted. Update local cache and state with final server data
          setActividades(prev => {
            const updated = [serverCleanAct, ...prev.filter(x => String(x.id) !== String(tempId) && String(x.id) !== String(serverCleanAct.id))];
            safeSetLocalStorage("fc_cache_actividades", JSON.stringify(updated));
            return updated;
          });
          // Remove from local unsynced activities list
          const curLocalStr = localStorage.getItem("fc_local_actividades");
          if (curLocalStr) {
            try {
              const curLocalList = JSON.parse(curLocalStr).filter((item: any) => String(item.id) !== String(tempId) && String(item.id) !== String(serverCleanAct.id));
              safeSetLocalStorage("fc_local_actividades", JSON.stringify(curLocalList));
            } catch (e){}
          }
        } else {
          console.warn("[DEBUG ACTIVIDAD BACKEND RESPUESTA] Respuesta servidor no OK:", res.status);
        }
      } catch (err) {
        console.error("Background sync failed for activity, will retry on reload:", err);
      }
    })();
  };

  const handleEditActividad = (act: Actividad) => {
    if (isUsuarioRestringido) {
      triggerAlert("Acceso Restringido", "No tiene permisos de edición (usuario restringido).");
      return;
    }
    setEditingActividadId(act.id);
    setNewActFecha(act.fecha);
    setNewActHora(act.hora);
    setNewActTexto(act.actividad);
    setNewActArea(act.area || "");
    setNewActFoto(act.foto || "");
    setShowActividadModal(true);
  };

  const handleDeleteActividad = async (id: number) => {
    if (isUsuarioRestringido) {
      triggerAlert("Acceso Restringido", "No tiene permisos para eliminar elementos (usuario restringido).");
      return;
    }
    triggerConfirm(
      "Confirmar Eliminación",
      "¿Eliminar actividad de este registro diario?",
      async () => {
        try {
          const localStr = localStorage.getItem("fc_local_actividades");
          if (localStr) {
            try {
              const list = JSON.parse(localStr).filter((item: any) => String(item.id) !== String(id));
              safeSetLocalStorage("fc_local_actividades", JSON.stringify(list));
            } catch(e){}
          }
          setActividades(prev => {
            const updated = prev.filter(x => String(x.id) !== String(id));
            safeSetLocalStorage("fc_cache_actividades", JSON.stringify(updated));
            return updated;
          });
          await fetch(`/api/actividades/${id}`, { method: "DELETE" });
        } catch (e) {
          console.error(e);
        }
      }
    );
  };

  // Generar correlativo para desvíos
  const runGenerarNumeroCorrelativo = () => {
    const año = new Date().getFullYear();
    const correlativo = String(desvios.length + 1).padStart(3, "0");
    return `DS-${año}-${correlativo}`;
  };

  // Auto-generate activity when a deviation or checklist is saved
  const autoCrearActividadAsociada = async (info: {
    fecha: string;
    area: string;
    actividad: string;
    foto: string;
  }) => {
    const payload = {
      fecha: info.fecha,
      hora: new Date().toTimeString().slice(0, 5),
      actividad: info.actividad,
      area: info.area,
      foto: info.foto
    };

    try {
      const res = await fetch("/api/actividades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const savedAct = await res.json();
        setActividades(prev => {
          const updated = [savedAct, ...prev.filter(x => x.id !== savedAct.id)];
          safeSetLocalStorage("fc_cache_actividades", JSON.stringify(updated));
          return updated;
        });
        console.log("Actividad diaria auto-generada con éxito en la nube.");
      } else {
        const localStr = localStorage.getItem("fc_local_actividades");
        let localList = [];
        if (localStr) {
          try { localList = JSON.parse(localStr); } catch (ee){}
        }
        const itemWithId = { ...payload, id: Date.now(), localOnly: true };
        localList.unshift(itemWithId);
        safeSetLocalStorage("fc_local_actividades", JSON.stringify(localList));
        setActividades(prev => [itemWithId, ...prev.filter(x => x.id !== itemWithId.id)]);
        console.log("Actividad diaria auto-generada y guardada localmente.");
      }
    } catch (e) {
      const localStr = localStorage.getItem("fc_local_actividades");
      let localList = [];
      if (localStr) {
        try { localList = JSON.parse(localStr); } catch (ee){}
      }
      const itemWithId = { ...payload, id: Date.now(), localOnly: true };
      localList.unshift(itemWithId);
      safeSetLocalStorage("fc_local_actividades", JSON.stringify(localList));
      setActividades(prev => [itemWithId, ...prev.filter(x => x.id !== itemWithId.id)]);
      console.log("Actividad diaria auto-generada y guardada localmente (error red).");
    }
  };

  // Add / Edit / Delete / Solve for Desvios
  const handleAddDesvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesDesc.trim()) {
      triggerAlert("Campos requeridos", "Cargue la descripción del desvío.");
      return;
    }
    const numeroAuto = newDesNumero.trim() !== "" ? newDesNumero.trim() : runGenerarNumeroCorrelativo();
    const originalDesvio = editingDesvioId ? desvios.find(d => d.id === editingDesvioId) : null;
    const finalResp = newDesRespList
      .map(r => {
        const n = r.nombre.trim();
        const t = r.tarea.trim();
        const f = r.fecha?.trim() || "";
        if (!n) return "";
        let details = t;
        if (f) {
          details = details ? `${details} | ${f}` : `| ${f}`;
        }
        return details ? `${n} (${details})` : n;
      })
      .filter(Boolean)
      .join(", ") || newDesResp.trim();
    const tempId = editingDesvioId || Date.now();
    const payload = {
      id: tempId,
      numero: numeroAuto,
      fecha: newDesFecha,
      area: newDesArea,
      tipo: newDesTipo,
      resp: finalResp,
      prioridad: newDesPrioridad,
      fechaLimite: newDesFechaLimite,
      desc: newDesDesc,
      riesgos: newDesRiesgos,
      sol: newDesSol,
      obs: newDesObs,
      foto: newDesFoto,
      estado: newDesEstado,
      resolucion: newDesResolucion,
      fotoResolucion: newDesFotoResolucion,
      fechaResolucion: newDesFechaResolucion
    };

    const resetStates = () => {
      setNewDesNumero("");
      setNewDesArea("");
      setNewDesResp("");
      setNewDesRespList([{ nombre: "", tarea: "", fecha: "" }]);
      setNewDesDesc("");
      setNewDesRiesgos("");
      setNewDesSol("");
      setNewDesObs("");
      setNewDesFoto("");
      setNewDesFechaLimite("");
      setNewDesEstado("Pendiente");
      setNewDesResolucion("");
      setNewDesFotoResolucion("");
      setNewDesFechaResolucion("");
      setEditingDesvioId(null);
    };

    // 1. Unconditionally save to local list first (Offline-First!)
    const localStr = localStorage.getItem("fc_local_desvios");
    let localList = [];
    if (localStr) {
      try { localList = JSON.parse(localStr); } catch (ee){}
    }
    const localItem = { ...payload, id: tempId, localOnly: true };
    localList = [localItem, ...localList.filter((x: any) => String(x.id) !== String(tempId))];
    safeSetLocalStorage("fc_local_desvios", JSON.stringify(localList));

    // 2. Instantly update the React State for maximum responsiveness!
    setDesvios(prev => {
      const updated = [localItem, ...prev.filter(x => String(x.id) !== String(tempId))];
      safeSetLocalStorage("fc_cache_desvios", JSON.stringify(updated));
      return updated;
    });

    // 3. Auto-generate Daily Activity locally (without waiting!)
    if (!editingDesvioId) {
      autoCrearActividadAsociada({
        fecha: payload.fecha,
        area: payload.area,
        actividad: `Identificación y registro de Desvío de Seguridad N° ${numeroAuto} en ${payload.area || "Sector General"}.\n\nDescripción del desvío: ${payload.desc}\nSolución propuesta: ${payload.sol || "Pendiente"}`,
        foto: payload.foto
      });
    }

    // 4. Link associated checklists in local state
    if (checklistActiveItemForDesvio) {
      setChecklistDesviosAsociados(prev => ({
        ...prev,
        [checklistActiveItemForDesvio]: numeroAuto || tempId.toString()
      }));
      setChecklistActiveItemForDesvio(null);
    }
    if (viewChecklistActiveItemForDesvio) {
      const { inspectionId, itemKey } = viewChecklistActiveItemForDesvio;
      const inspection = inspecciones.find(ins => ins.id === inspectionId);
      if (inspection) {
        const updatedDesviosAsociados = {
          ...(inspection.desviosAsociados || {}),
          [itemKey]: numeroAuto || tempId.toString()
        };
        (async () => {
          await fetch(`/api/inspecciones/${inspectionId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ desviosAsociados: updatedDesviosAsociados })
          }).catch(() => {});
        })();
        
        setInspecciones(prev => {
          const updated = prev.map(ins => {
            if (ins.id === inspectionId) {
              return { ...ins, desviosAsociados: updatedDesviosAsociados };
            }
            return ins;
          });
          safeSetLocalStorage("fc_cache_inspecciones", JSON.stringify(updated));
          return updated;
        });

        setSelectedChecklistForView(prev => {
          if (prev && prev.id === inspectionId) {
            return {
              ...prev,
              desviosAsociados: updatedDesviosAsociados
            };
          }
          return prev;
        });
      }
      setViewChecklistActiveItemForDesvio(null);
    }

    // 5. Instantly close the modal and reset forms (Zero latency!)
    setShowDesvioModal(false);
    resetStates();
    triggerAlert("Éxito", "El desvío ha sido guardado localmente y se sincronizará en segundo plano.");

    // 6. Perform background server synchronization without blocking the UI
    (async () => {
      try {
        const url = editingDesvioId ? `/api/desvios/${editingDesvioId}` : "/api/desvios";
        const method = editingDesvioId ? "PUT" : "POST";
        const res = await fetch(url, {
          method: method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const savedDesvio = await res.json().catch(() => ({ ...payload, id: tempId }));
          // Server accepted. Update local state and cache with final server data (clear localOnly)
          setDesvios(prev => {
            const updated = [savedDesvio, ...prev.filter(x => String(x.id) !== String(tempId))];
            safeSetLocalStorage("fc_cache_desvios", JSON.stringify(updated));
            return updated;
          });
          // Remove from local unsynced desvios list
          const curLocalStr = localStorage.getItem("fc_local_desvios");
          if (curLocalStr) {
            try {
              const curLocalList = JSON.parse(curLocalStr).filter((item: any) => String(item.id) !== String(tempId));
              safeSetLocalStorage("fc_local_desvios", JSON.stringify(curLocalList));
            } catch (e){}
          }
        }
      } catch (err) {
        console.error("Background sync failed for deviation, will retry on reload:", err);
      }
    })();
  };

  const handleEditDesvio = (des: Desvio) => {
    if (isUsuarioRestringido) {
      triggerAlert("Acceso Restringido", "No tiene permisos de edición (usuario restringido).");
      return;
    }
    setEditingDesvioId(des.id);
    setNewDesNumero(des.numero);
    setNewDesFecha(des.fecha);
    setNewDesArea(des.area || "");
    setNewDesTipo(des.tipo || "Condición insegura");
    setNewDesResp(des.resp || "");
    const parsedList = des.resp 
      ? splitResponsibles(des.resp).map(str => {
          const match = str.trim().match(/^(.*?)\s*\((.*?)\)$/);
          if (match) {
            const inner = match[2].trim();
            const barIndex = inner.indexOf('|');
            if (barIndex !== -1) {
              const tarea = inner.slice(0, barIndex).trim();
              const fecha = inner.slice(barIndex + 1).trim();
              return { nombre: match[1].trim(), tarea, fecha };
            }
            return { nombre: match[1].trim(), tarea: inner, fecha: "" };
          }
          return { nombre: str.trim(), tarea: "", fecha: "" };
        }).filter(x => x.nombre)
      : [];
    setNewDesRespList(parsedList.length > 0 ? parsedList : [{ nombre: "", tarea: "", fecha: "" }]);
    setNewDesPrioridad(des.prioridad || "Moderado");
    setNewDesFechaLimite(des.fechaLimite || "");
    setNewDesDesc(des.desc || "");
    setNewDesRiesgos(des.riesgos || "");
    setNewDesSol(des.sol || "");
    setNewDesObs(des.obs || "");
    setNewDesFoto(des.foto || "");
    setNewDesEstado(des.estado || "Pendiente");
    setNewDesResolucion(des.resolucion || "");
    setNewDesFotoResolucion(des.fotoResolucion || "");
    setNewDesFechaResolucion(des.fechaResolucion || "");
    setShowDesvioModal(true);
  };

  const handleResolverDesvio = (id: number) => {
    const des = desvios.find(d => d.id === id);
    setSolvingDesvioId(id);
    setSolvingText("");
    setSolvingFoto("");
    setSolvingFecha(new Date().toISOString().slice(0, 10));
    setSolvingObs(des?.obs || "");
  };

  const submitResolverDesvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solvingText.trim()) {
      triggerAlert("Campos requeridos", "Por favor describa la resolución.");
      return;
    }
    const updatePayload = {
      estado: "Solucionado",
      resolucion: solvingText,
      fotoResolucion: solvingFoto,
      fechaResolucion: solvingFecha || new Date().toISOString().slice(0, 10),
      obs: solvingObs
    };

    const tempId = solvingDesvioId;

    // 1. Instantly update React State and cache
    setDesvios(prev => {
      const updated = prev.map(d => {
        if (d.id === tempId) {
          return { ...d, ...updatePayload };
        }
        return d;
      });
      safeSetLocalStorage("fc_cache_desvios", JSON.stringify(updated));
      return updated;
    });

    // 2. Unconditionally save resolution to local list for offline capability
    const localStr = localStorage.getItem("fc_local_desvios");
    let localList = [];
    if (localStr) {
      try { localList = JSON.parse(localStr); } catch (ee){}
    }
    const existingLocalIndex = localList.findIndex((x: any) => x.id === tempId);
    if (existingLocalIndex !== -1) {
      localList[existingLocalIndex] = { ...localList[existingLocalIndex], ...updatePayload, localOnly: true };
    } else {
      const currentDes = desvios.find(d => d.id === tempId);
      const fullPayload = { ...currentDes, ...updatePayload, id: tempId, localOnly: true };
      localList.unshift(fullPayload);
    }
    safeSetLocalStorage("fc_local_desvios", JSON.stringify(localList));

    // 3. Clear solving inputs instantly
    setSolvingDesvioId(null);
    setSolvingText("");
    setSolvingFoto("");
    setSolvingFecha("");
    setSolvingObs("");

    // 4. Notify user of immediate success
    triggerAlert("Éxito", "Desvío marcado como solucionado correctamente y guardado localmente.");

    // 5. Run the server sync in the background
    (async () => {
      try {
        const res = await fetch(`/api/desvios/${tempId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatePayload)
        });
        if (res.ok) {
          // Sync succeeded. Clean up localOnly and save local state as synced
          const curLocalStr = localStorage.getItem("fc_local_desvios");
          if (curLocalStr) {
            try {
              const curLocalList = JSON.parse(curLocalStr).filter((item: any) => item.id !== tempId);
              safeSetLocalStorage("fc_local_desvios", JSON.stringify(curLocalList));
            } catch (err){}
          }
        }
      } catch (err) {
        console.error("Background sync failed for resolving deviation:", err);
      }
    })();
  };

  const handleSubirFotoResolucion = async (id: number, file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      let compressed = "";
      try {
        compressed = await compressImage(base64);
        
        // Optimistic state update
        setDesvios(prev => {
          const updated = prev.map(d => {
            if (d.id === id) {
              return { ...d, fotoResolucion: compressed };
            }
            return d;
          });
          safeSetLocalStorage("fc_cache_desvios", JSON.stringify(updated));
          return updated;
        });
      } catch (compressErr) {
        console.error("Error compressing image:", compressErr);
        compressed = base64;
      }

      try {
        const res = await fetch(`/api/desvios/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fotoResolucion: compressed })
        });
        if (!res.ok) {
          const localStr = localStorage.getItem("fc_local_desvios");
          let localList = [];
          if (localStr) {
            try { localList = JSON.parse(localStr); } catch (ee){}
          }
          const existingLocalIndex = localList.findIndex((x: any) => x.id === id);
          if (existingLocalIndex !== -1) {
            localList[existingLocalIndex] = { ...localList[existingLocalIndex], fotoResolucion: compressed, localOnly: true };
          } else {
            const currentDes = desvios.find(d => d.id === id);
            const fullPayload = { ...currentDes, fotoResolucion: compressed, id, localOnly: true };
            localList.unshift(fullPayload);
          }
          safeSetLocalStorage("fc_local_desvios", JSON.stringify(localList));
        }
      } catch (err) {
        console.error(err);
        const localStr = localStorage.getItem("fc_local_desvios");
        let localList = [];
        if (localStr) {
          try { localList = JSON.parse(localStr); } catch (ee){}
        }
        const existingLocalIndex = localList.findIndex((x: any) => x.id === id);
        if (existingLocalIndex !== -1) {
          localList[existingLocalIndex] = { ...localList[existingLocalIndex], fotoResolucion: compressed, localOnly: true };
        } else {
          const currentDes = desvios.find(d => d.id === id);
          const fullPayload = { ...currentDes, fotoResolucion: compressed, id, localOnly: true };
          localList.unshift(fullPayload);
        }
        safeSetLocalStorage("fc_local_desvios", JSON.stringify(localList));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteDesvio = async (id: number) => {
    if (isUsuarioRestringido) {
      triggerAlert("Acceso Restringido", "No tiene permisos para eliminar elementos (usuario restringido).");
      return;
    }
    triggerConfirm(
      "Confirmar Eliminación",
      "¿Eliminar este desvío permanentemente?",
      async () => {
        try {
          const localStr = localStorage.getItem("fc_local_desvios");
          if (localStr) {
            try {
              const list = JSON.parse(localStr).filter((item: any) => String(item.id) !== String(id));
              safeSetLocalStorage("fc_local_desvios", JSON.stringify(list));
            } catch(e){}
          }
          
          // Optimistic state update
          setDesvios(prev => {
            const updated = prev.filter(d => String(d.id) !== String(id));
            safeSetLocalStorage("fc_cache_desvios", JSON.stringify(updated));
            return updated;
          });

          await fetch(`/api/desvios/${id}`, { method: "DELETE" });
        } catch (e) {
          console.error(e);
        }
      }
    );
  };

  const handleSaveChecklist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checklistSector.trim()) {
      triggerAlert("Campos requeridos", "Por favor cargue el sector / área de la inspección.");
      return;
    }
    const tecnicoRegistrador = checklistTecnico.trim() || usuarioActivo?.nombre || "Técnico";
    const tempId = Date.now();
    const payload = {
      id: tempId,
      fecha: checklistFecha,
      sector: checklistSector,
      tecnico: tecnicoRegistrador,
      respuestas: checklistRespuestas,
      observaciones: checklistObservaciones,
      desviosAsociados: checklistDesviosAsociados,
      tipoInspeccion: checklistTipoInspeccion,
      foto: checklistFoto,
      ...(checklistTipoInspeccion === "externo" ? { tipoTrabajoExterno: checklistTipoTrabajoExterno } : {})
    };

    const resetStates = () => {
      setChecklistSector("");
      setChecklistObservaciones("");
      setChecklistRespuestas({});
      setChecklistDesviosAsociados({});
      setChecklistActiveItemForDesvio(null);
      setChecklistTipoInspeccion("produccion");
      setChecklistTipoTrabajoExterno("Construcción");
      setChecklistFoto("");
    };

    try {
      // 1. Unconditionally save to local list first (Offline-First!)
      const localStr = localStorage.getItem("fc_local_inspecciones");
      let localList = [];
      if (localStr) {
        try { localList = JSON.parse(localStr); } catch(ee){}
      }
      const localItem = { ...payload, localOnly: true };
      localList.unshift(localItem);
      safeSetLocalStorage("fc_local_inspecciones", JSON.stringify(localList));

      // 2. Instantly update React State and cache for zero delay
      setInspecciones(prev => {
        const updated = [localItem, ...prev.filter(x => String(x.id) !== String(tempId))];
        safeSetLocalStorage("fc_cache_inspecciones", JSON.stringify(updated));
        return updated;
      });

      // 3. Auto-generate Daily Activity associated with this checklist (asynchronous call)
      await autoCrearActividadAsociada({
        fecha: payload.fecha,
        area: payload.sector,
        actividad: `Realización de Inspección General / Checklist de Seguridad (${payload.tipoInspeccion === "externo" ? "Trabajo Externo - " + payload.tipoTrabajoExterno : "Producción General"}) en sector ${payload.sector || "General"}.\n\nInspector: ${payload.tecnico}\nObservaciones: ${payload.observaciones || "Sin observaciones específicas."}`,
        foto: checklistFoto
      }).catch(err => console.error("Error auto-generating associated activity:", err));

      // 4. Save to central database permanently and await its response
      const res = await fetch("/api/inspecciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const savedIns = await res.json().catch(() => ({ ...payload, id: tempId }));
        // Update local state and cache with final server data, clearing localOnly tag
        setInspecciones(prev => {
          const updated = [savedIns, ...prev.filter(x => String(x.id) !== String(tempId))];
          safeSetLocalStorage("fc_cache_inspecciones", JSON.stringify(updated));
          return updated;
        });

        // Remove from local unsynced checklists list
        const curLocalStr = localStorage.getItem("fc_local_inspecciones");
        if (curLocalStr) {
          try {
            const curLocalList = JSON.parse(curLocalStr).filter((item: any) => String(item.id) !== String(tempId));
            safeSetLocalStorage("fc_local_inspecciones", JSON.stringify(curLocalList));
          } catch (err){}
        }
      }

      // 5. Close modal, reset form inputs and navigate
      setShowChecklistModal(false);
      resetStates();
      setFechaGlobal(payload.fecha);
      setInspeccionTab("checklists");
      setSeguridadPage("inicio");

      // 6. Notify user of successful permanent save
      triggerAlert("Éxito", "El checklist de seguridad ha sido guardado exitosamente de forma permanente.");

    } catch (err) {
      console.error("Error saving checklist:", err);
      // Fallback: Notify user of local save in case of any network failure
      setShowChecklistModal(false);
      resetStates();
      setFechaGlobal(payload.fecha);
      setInspeccionTab("checklists");
      setSeguridadPage("inicio");
      triggerAlert("Sincronización Diferida", "El checklist ha sido guardado localmente en este dispositivo y se sincronizará cuando vuelva la conexión.");
    }
  };

  const handleSaveAmbulancia = async (e: React.FormEvent) => {
    e.preventDefault();
    const tecnicoRegistrador = ambulanceResponsable().trim() || usuarioActivo?.nombre || "Técnico";
    const tempId = Date.now();
    const payload = {
      id: tempId,
      fecha: ambulanciaFecha,
      sector: "Control de Ambulancia (REG-SSO-017)",
      tecnico: tecnicoRegistrador,
      respuestas: {},
      observaciones: ambulanciaObservaciones,
      desviosAsociados: {},
      
      // Ambulance register fields
      tipo: "ambulancia",
      turno: ambulanciaTurno,
      vehiculo: ambulanciaVehiculo,
      chapa: ambulanciaChapa,
      habilitacionAlDia: ambulanciaHabilitacionAlDia,
      fechaVencimientoHabilitacion: ambulanciaFechaVencimientoHabilitacion,
      kilometraje: ambulanciaKilometraje,
      combustible: ambulanciaCombustible,
      luces: ambulanciaLuces,
      aireAcondicionado: ambulanciaAire,
      radio: ambulanciaRadio,
      neumaticos: ambulanciaNeumaticos,
      bateria: ambulanciaBateria,
      detallesObservados: ambulanciaDetallesObservados,
      responsable: tecnicoRegistrador,
      foto: ambulanciaFoto
    };

    const resetStates = () => {
      setAmbulanciaKilometraje("");
      setAmbulanciaRadio("");
      setAmbulanciaNeumaticos("");
      setAmbulanciaBateria("");
      setAmbulanciaObservaciones("");
      setAmbulanciaDetallesObservados("");
      setAmbulanciaFoto("");
      setAmbulanciaLuces({
        baja: false,
        alta: false,
        buscahuella: false,
        stop: false,
        cabinaFrontal: false,
        cabinaPosterior: false,
        barraFrontal: false,
        barraPosterior: false,
        sirenaVolumen: false,
        sirenaSonido: false
      });
      setAmbulanciaAire({
        frontal: false,
        cabinaPosterior: false,
        extractor: false
      });
    };

    try {
      // 1. Unconditionally save to local list first (Offline-First!)
      const localStr = localStorage.getItem("fc_local_inspecciones");
      let localList = [];
      if (localStr) {
        try { localList = JSON.parse(localStr); } catch(ee){}
      }
      const localItem = { ...payload, localOnly: true };
      localList.unshift(localItem);
      safeSetLocalStorage("fc_local_inspecciones", JSON.stringify(localList));

      // 2. Instantly update React State and cache for zero delay
      setInspecciones(prev => {
        const updated = [localItem, ...prev.filter(x => String(x.id) !== String(tempId))];
        safeSetLocalStorage("fc_cache_inspecciones", JSON.stringify(updated));
        return updated;
      });

      // 3. Auto-generate Daily Activity associated with this ambulance checklist (asynchronous call)
      await autoCrearActividadAsociada({
        fecha: payload.fecha,
        area: "Control de Ambulancia (REG-SSO-017)",
        actividad: `Control e Inspección de Ambulancia (REG-SSO-017) de la planta para el turno ${payload.turno}.\n\nVehículo: ${payload.vehiculo} (Chapa: ${payload.chapa || "N/A"})\nKilometraje: ${payload.kilometraje || "N/A"} Km\nResponsable: ${payload.responsable}\nDetalles Observados: ${payload.detallesObservados || "Sin novedades."}\nObservaciones: ${payload.observaciones || "Control de rutina satisfactorio."}`,
        foto: ambulanciaFoto
      }).catch(err => console.error("Error auto-generating ambulance activity:", err));

      // 4. Save to central database permanently and await its response
      const res = await fetch("/api/inspecciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const savedIns = await res.json().catch(() => ({ ...payload, id: tempId }));
        // Update local state and cache with final server data, resolving localOnly tag
        setInspecciones(prev => {
          const updated = [savedIns, ...prev.filter(x => String(x.id) !== String(tempId))];
          safeSetLocalStorage("fc_cache_inspecciones", JSON.stringify(updated));
          return updated;
        });

        // Remove from local unsynced checklists list
        const curLocalStr = localStorage.getItem("fc_local_inspecciones");
        if (curLocalStr) {
          try {
            const curLocalList = JSON.parse(curLocalStr).filter((item: any) => String(item.id) !== String(tempId));
            safeSetLocalStorage("fc_local_inspecciones", JSON.stringify(curLocalList));
          } catch (err){}
        }
      }

      // 5. Close modal, reset form inputs and navigate
      setShowAmbulanciaModal(false);
      resetStates();
      setFechaGlobal(payload.fecha);
      setInspeccionTab("checklists");
      setSeguridadPage("inicio");

      // 6. Notify user of successful permanent save
      triggerAlert("Éxito", "El control de ambulancia ha sido guardado exitosamente de forma permanente.");

    } catch (err) {
      console.error("Error saving ambulance control:", err);
      // Fallback: Notify user of local save in case of any network failure
      setShowAmbulanciaModal(false);
      resetStates();
      setFechaGlobal(payload.fecha);
      setInspeccionTab("checklists");
      setSeguridadPage("inicio");
      triggerAlert("Sincronización Diferida", "El control de ambulancia ha sido guardado localmente en este dispositivo y se sincronizará cuando vuelva la conexión.");
    }
  };

  const ambulanceResponsable = () => {
    return ambulanciaResponsable || usuarioActivo?.nombre || "";
  };

  const handleImprimirAmbulancia = (ins: InspeccionChecklist) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      triggerAlert("Ventana emergente bloqueada", "Habilite las ventanas emergentes para poder imprimir este registro.");
      return;
    }

    const luces = ins.luces || {
      baja: false,
      alta: false,
      buscahuella: false,
      stop: false,
      cabinaFrontal: false,
      cabinaPosterior: false,
      barraFrontal: false,
      barraPosterior: false,
      sirenaVolumen: false,
      sirenaSonido: false
    };

    const aireAcondicionado = ins.aireAcondicionado || {
      frontal: false,
      cabinaPosterior: false,
      extractor: false
    };

    printWindow.document.write(`
      <html>
        <head>
          <title>REG-SSO-017 - CONTROL DE AMBULANCIA - Chapa ${ins.chapa || "AAUD 717"}</title>
          <style>
            @page {
              size: A4;
              margin: 15mm;
            }
            body { 
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; 
              padding: 0; 
              margin: 0; 
              color: #000; 
              line-height: 1.3; 
              font-size: 11px;
              -webkit-print-color-adjust: exact !important; 
              print-color-adjust: exact !important; 
            }
            .header-table { 
              width: 100%; 
              border-collapse: collapse; 
              border: 1.5px solid #000; 
              margin-bottom: 12px; 
            }
            .header-table td { 
              border: 1.5px solid #000; 
              padding: 6px; 
              text-align: center; 
              vertical-align: middle; 
            }
            
            .meta-section {
              display: flex;
              justify-content: space-between;
              margin-bottom: 12px;
              font-size: 11px;
              border-bottom: 1px solid #c0c0c0;
              padding-bottom: 8px;
            }
            .meta-section-left {
              width: 60%;
              line-height: 1.6;
            }
            .meta-section-right {
              width: 35%;
              text-align: right;
              line-height: 1.6;
            }

            .control-table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-bottom: 12px; 
              font-size: 11px; 
            }
            .control-table th, .control-table td { 
              border: 1.5px solid #000; 
              padding: 6px; 
              text-align: left; 
              vertical-align: middle; 
            }
            .control-table td.label-col { 
              background-color: #f8fafc; 
              font-weight: bold; 
              width: 25%;
            }
            
            .box-inline { 
              width: 13px; 
              height: 13px; 
              border: 1.5px solid #000; 
              display: inline-flex; 
              align-items: center; 
              justify-content: center; 
              margin-left: 5px; 
              margin-right: 5px;
              font-size: 10px; 
              font-weight: bold; 
              vertical-align: middle;
              line-height: 1;
              background-color: #fff;
            }

            .lights-grid {
              width: 100%;
              border-collapse: collapse;
              margin: 0;
            }
            .lights-grid td {
              border: none;
              padding: 4px 6px;
              vertical-align: top;
            }
            .lights-title {
              font-weight: bold;
              text-decoration: underline;
              margin-bottom: 4px;
              font-size: 10px;
              color: #000;
            }
            
            .diagram-container {
              border: 1.5px solid #000;
              padding: 8px;
              margin-bottom: 12px;
              background-color: #fafafa;
            }
            .diagram-title {
              font-size: 10px;
              font-weight: bold;
              text-transform: uppercase;
              margin-bottom: 6px;
              border-bottom: 1px solid #7f8c8d;
              padding-bottom: 2px;
            }
            .diagram-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 8px;
              text-align: center;
            }

            .signature-area {
              margin-top: 30px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            
            .footer-text { 
              font-size: 8px; 
              text-align: center; 
              color: #475569; 
              margin-top: 25px; 
              border-top: 1px solid #cbd5e1; 
              padding-top: 8px; 
            }
            
            @media print {
              * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
              body { margin: 0; padding: 0; }
            }
          </style>
        </head>
        <body>
          <table class="header-table">
            <tr>
              <td style="width: 25%; text-align: center; font-family: sans-serif;">
                <div style="font-weight: 905; font-size: 13px; letter-spacing: -0.3px; color: #b91c1c; margin-bottom: 2px;">FRIGOCHACO</div>
                <div style="font-size: 7.5px; font-weight: bold; line-height: 1.1; color: #334155;">COOP. COL. MULT. FERNHEIM LTDA.</div>
                <div style="font-size: 7.5px; font-weight: bold; color: #334155;">FRIGORÍFICO FRIGOCHACO</div>
              </td>
              <td style="width: 50%; text-align: center;">
                <div style="font-size: 12px; font-weight: bold; text-decoration: underline; letter-spacing: 0.5px;">REGISTRO DE CONTROL DE AMBULANCIA</div>
              </td>
              <td style="width: 25%; font-size: 8px; text-align: left; line-height: 1.4; padding-left: 8px;">
                <div><b>CÓDIGO:</b> REG-SSO-017</div>
                <div><b>REVISIÓN:</b> 00</div>
                <div><b>FECHA:</b> 21 / 03 / 2025</div>
              </td>
            </tr>
          </table>

          <div class="meta-section">
            <div class="meta-section-left">
              <div><b>Vehículo:</b> ${ins.vehiculo || "Ambulancia"}</div>
              <div><b>Chapa N°:</b> ${ins.chapa || "AAUD 717"}</div>
              <div>
                <b>Habilitación Vehicular al día:</b>
                <span style="margin-left: 10px;">SI <span class="box-inline">${ins.habilitacionAlDia === 'SI' ? '✔' : ''}</span></span>
                <span style="margin-left: 15px;">NO <span class="box-inline">${ins.habilitacionAlDia === 'NO' ? '✔' : ''}</span></span>
              </div>
              <div><b>Fecha vencimiento habilitación:</b> ${ins.fechaVencimientoHabilitacion || "____________________"}</div>
            </div>
            <div class="meta-section-right">
              <div><b>Fecha:</b> ${ins.fecha}</div>
              <div><b>Turno:</b> ${ins.turno || "____________________"}</div>
            </div>
          </div>

          <table class="control-table">
            <tr>
              <td class="label-col">Kilometraje</td>
              <td style="font-weight: bold; font-size: 12px; border: 1.5px solid #000;">${ins.kilometraje || ""} Km</td>
            </tr>
            <tr>
              <td class="label-col">Combustible</td>
              <td style="border: 1.5px solid #000;">
                <div style="display: flex; gap: 24px; font-weight: bold;">
                  <div>¼ <span class="box-inline">${ins.combustible === '1/4' ? '✔' : ''}</span></div>
                  <div>½ <span class="box-inline">${ins.combustible === '1/2' ? '✔' : ''}</span></div>
                  <div>¾ <span class="box-inline">${ins.combustible === '3/4' ? '✔' : ''}</span></div>
                  <div>FULL <span class="box-inline">${ins.combustible === 'FULL' ? '✔' : ''}</span></div>
                </div>
              </td>
            </tr>
            <tr>
              <td class="label-col">Luces</td>
              <td style="border: 1.5px solid #000; padding: 0;">
                <table class="lights-grid">
                  <tr>
                    <td style="border-right: 1.5px solid #000; border-bottom: 1.5px solid #000; width: 50%;">
                      <div class="lights-title">Externas</div>
                      <div style="margin-bottom: 3px;"><span class="box-inline" style="margin-left:0;">${luces.baja ? '✔' : ''}</span> Baja</div>
                      <div style="margin-bottom: 3px;"><span class="box-inline" style="margin-left:0;">${luces.alta ? '✔' : ''}</span> Alta</div>
                      <div style="margin-bottom: 3px;"><span class="box-inline" style="margin-left:0;">${luces.buscahuella ? '✔' : ''}</span> Buscahuella</div>
                      <div><span class="box-inline" style="margin-left:0;">${luces.stop ? '✔' : ''}</span> Stop</div>
                    </td>
                    <td style="border-bottom: 1.5px solid #000; width: 50%;">
                      <div class="lights-title">Internas</div>
                      <div style="margin-bottom: 3px;"><span class="box-inline" style="margin-left:0;">${luces.cabinaFrontal ? '✔' : ''}</span> Cabina Frontal</div>
                      <div><span class="box-inline" style="margin-left:0;">${luces.cabinaPosterior ? '✔' : ''}</span> Cabina Posterior</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-right: 1.5px solid #000;">
                      <div class="lights-title">Barra de luces</div>
                      <div style="margin-bottom: 3px;"><span class="box-inline" style="margin-left:0;">${luces.barraFrontal ? '✔' : ''}</span> Frontales</div>
                      <div><span class="box-inline" style="margin-left:0;">${luces.barraPosterior ? '✔' : ''}</span> Posteriores</div>
                    </td>
                    <td>
                      <div class="lights-title">Sirena</div>
                      <div style="margin-bottom: 3px;"><span class="box-inline" style="margin-left:0;">${luces.sirenaVolumen ? '✔' : ''}</span> Volumen</div>
                      <div><span class="box-inline" style="margin-left:0;">${luces.sirenaSonido ? '✔' : ''}</span> Sonido</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td class="label-col">Aire Acondicionado</td>
              <td style="border: 1.5px solid #000;">
                <div style="display: flex; gap: 20px;">
                  <div>Frontal <span class="box-inline">${aireAcondicionado.frontal ? '✔' : ''}</span></div>
                  <div>Cabina posterior <span class="box-inline">${aireAcondicionado.cabinaPosterior ? '✔' : ''}</span></div>
                  <div>Extractor <span class="box-inline">${aireAcondicionado.extractor ? '✔' : ''}</span></div>
                </div>
              </td>
            </tr>
            <tr>
              <td class="label-col">Varios</td>
              <td style="border: 1.5px solid #000; line-height: 1.5;">
                <div><b>Radio:</b> ${ins.radio || "__________________________________________________________________"}</div>
                <div style="margin-top: 4px;"><b>Neumáticos:</b> ${ins.neumaticos || "__________________________________________________________________"}</div>
                <div style="margin-top: 4px;"><b>Estado de la Batería:</b> ${ins.bateria || "__________________________________________________________________"}</div>
              </td>
            </tr>
            <tr>
              <td class="label-col">Observaciones</td>
              <td style="border: 1.5px solid #000; min-height: 35px; vertical-align: top;">
                ${ins.observaciones || ""}
              </td>
            </tr>
          </table>

          <div class="diagram-container">
            <div class="diagram-title">Esquema de Inspección de Unidad (vistas ilustrativas para marcar)</div>
            <div class="diagram-grid">
              <div>
                <svg viewBox="0 0 120 50" style="width: 100%; max-height: 52px; fill: none;">
                  <ellipse cx="28" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                  <ellipse cx="92" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                  <!-- Base Body Shell (white) -->
                  <path d="M 12 37 h 12 L 25 35 h 11 l 1 2 h 51 l 1 -2 h 11 l 1 2 h 10 V 17 c 0 -2 -1 -3 -3 -3 H 55 L 43 14 L 24 16 L 13 28 c -1 1 -1 3 -1 4 z" fill="#ffffff" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round"/>
                  <!-- Green horizontal stripe -->
                  <rect x="12" y="29.5" width="97.5" height="2" fill="#10b981"/>
                  <!-- Green cross on sliding door -->
                  <path d="M 54 22 h 4 v -3 h 2 v 3 h 4 v 2 h -4 v 3 h -2 v -3 h -4 z" fill="#10b981"/>
                  <!-- Front wrap-around headlight -->
                  <path d="M 12 32 c 0 -2 2 -4 5 -4 c 1 1 0 3 -5 4 z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.5"/>
                  <!-- Rear wrap-around taillight -->
                  <path d="M 111 25 c 0 -1 1 2 1 8 h -1 z" fill="#ef4444" stroke="#b91c1c" stroke-width="0.5"/>
                  <!-- Windows (with realistic dark glass tint) -->
                  <path d="M 26 17 L 39 17 V 25 H 22 H 18 L 26 17 Z" fill="#1e293b" opacity="0.85"/>
                  <rect x="42" y="17" width="28" height="8" rx="1" fill="#1e293b" opacity="0.85"/>
                  <path d="M 73 17 H 105 c 1 0 2 1 2 2 v 6 H 73 Z" fill="#1e293b" opacity="0.85"/>
                  <!-- Panel dividing lines -->
                  <path d="M 40 15 v 20.5" stroke="#94a3b8" stroke-width="0.8" />
                  <path d="M 71 15 v 19" stroke="#94a3b8" stroke-width="0.8" />
                  <!-- Green siren bar over front cabin (from the photo) -->
                  <rect x="43" y="10" width="10" height="3.5" rx="1" fill="#10b981" stroke="#047857" stroke-width="0.5"/>
                  <rect x="47" y="13.5" width="2" height="1" fill="#475569" stroke="none"/>
                  <!-- Orange warning beacon over rear spoiler -->
                  <rect x="105" y="12" width="2.5" height="2" rx="0.5" fill="#f59e0b" stroke="#d97706" stroke-width="0.4"/>
                  <!-- Highly realistic 6-spoke alloy wheels (as on the vehicle) -->
                  <circle cx="28" cy="37" r="6" fill="#1e293b"/>
                  <circle cx="28" cy="37" r="3.7" fill="#cbd5e1" stroke="#475569" stroke-width="0.5"/>
                  <circle cx="28" cy="37" r="1.1" fill="#94a3b8"/>
                  <line x1="28" y1="33.3" x2="28" y2="40.7" stroke="#475569" stroke-width="0.6"/>
                  <line x1="24.8" y1="35.15" x2="31.2" y2="38.85" stroke="#475569" stroke-width="0.6"/>
                  <line x1="24.8" y1="38.85" x2="31.2" y2="35.15" stroke="#475569" stroke-width="0.6"/>
                  
                  <circle cx="92" cy="37" r="6" fill="#1e293b"/>
                  <circle cx="92" cy="37" r="3.7" fill="#cbd5e1" stroke="#475569" stroke-width="0.5"/>
                  <circle cx="92" cy="37" r="1.1" fill="#94a3b8"/>
                  <line x1="92" y1="33.3" x2="92" y2="40.7" stroke="#475569" stroke-width="0.6"/>
                  <line x1="88.8" y1="35.15" x2="95.2" y2="38.85" stroke="#475569" stroke-width="0.6"/>
                  <line x1="88.8" y1="38.85" x2="95.2" y2="35.15" stroke="#475569" stroke-width="0.6"/>
                </svg>
                <div style="font-size: 8.5px; font-weight: bold; margin-top: 2px;">Lateral Izquierdo</div>
              </div>
              
              <div>
                <svg viewBox="0 0 60 50" style="width: 100%; max-height: 52px; fill: none;">
                  <ellipse cx="30" cy="44" rx="20" ry="1.5" fill="#cbd5e1"/>
                  <rect x="15" y="40" width="4" height="4" fill="#1e293b" rx="1"/>
                  <rect x="41" y="40" width="4" height="4" fill="#1e293b" rx="1"/>
                  <!-- Mirrors -->
                  <path d="M 12 21 c -2 0 -3 2 -2 4 l 2 2 h 2 z" fill="#1e293b"/>
                  <path d="M 48 21 c 2 0 3 2 2 4 l -2 2 h -2 z" fill="#1e293b"/>
                  <!-- Body and rounded nose -->
                  <path d="M 14 43 L 13 23 c 0 -3 2 -5 5 -5 h 24 c 3 0 5 2 5 5 l -1 20 z" fill="#ffffff" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round"/>
                  <!-- Windshield -->
                  <path d="M 17 20 h 26 L 41 28 H 19 Z" fill="#1e293b" opacity="0.85" stroke="#1e293b" stroke-width="0.5"/>
                  <rect x="29" y="20.5" width="2" height="1" fill="#cbd5e1"/>
                  <line x1="30" y1="20" x2="30" y2="20.5" stroke="#cbd5e1" stroke-width="0.5"/>
                  <!-- Curved green stripe on hood (from the photo!) -->
                  <path d="M 17 28.5 c 5 1.5 21 1.5 26 0" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round"/>
                  <!-- Green cross on hood -->
                  <path d="M 28.5 29 h 3 v -1.2 h 1.2 v 1.2 h 3 v 1.2 h -3 v 1.2 h -1.2 v -1.2 h -3 z" fill="#10b981"/>
                  <!-- Grille with realistic slats and silver Hyundai oval logo -->
                  <path d="M 22 33 h 16 L 36 38 H 24 Z" fill="#334155" stroke="#1e293b" stroke-width="0.5"/>
                  <line x1="23.5" y1="34.5" x2="36.5" y2="34.5" stroke="#cbd5e1" stroke-width="0.5"/>
                  <line x1="24.5" y1="36.2" x2="35.5" y2="36.2" stroke="#cbd5e1" stroke-width="0.5"/>
                  <ellipse cx="30" cy="35.2" rx="1.8" ry="1.0" fill="none" stroke="#e2e8f0" stroke-width="0.6"/>
                  <!-- Modern H1 Headlamps with amber corner indicators -->
                  <path d="M 14 31 L 21.5 33 L 20 37 L 14.5 35.5 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.5"/>
                  <path d="M 14.5 31.5 L 18 33.5 L 16.5 36 Z" fill="#fef08a" opacity="0.8"/>
                  <path d="M 46 31 L 38.5 33 L 40 37 L 45.5 35.5 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.5"/>
                  <path d="M 45.5 31.5 L 42 33.5 L 43.5 36 Z" fill="#fef08a" opacity="0.8"/>
                  <!-- License plate on bumper with Paraguay badge look -->
                  <rect x="22" y="42" width="16" height="4.2" fill="#f8fafc" stroke="#1e293b" stroke-width="0.6" rx="0.5"/>
                  <rect x="22.2" y="42.2" width="15.6" height="3.8" fill="none" stroke="#3b82f6" stroke-width="0.2"/>
                  <text x="30" y="44.8" font-size="2" font-weight="900" text-anchor="middle" fill="#1e293b" letter-spacing="0.1">AMBULANCIA</text>
                  <!-- Green Siren Lightbar on roof (from the photo) -->
                  <rect x="18" y="14" width="24" height="3.5" rx="1.5" fill="#10b981" stroke="#047857" stroke-width="0.5"/>
                  <rect x="28" y="17.5" width="4" height="1" fill="#475569"/>
                  <rect x="27" y="14.3" width="6" height="2.8" fill="#e2e8f0" opacity="0.6" rx="0.5"/>
                </svg>
                <div style="font-size: 8.5px; font-weight: bold; margin-top: 2px;">Vista Delantera</div>
              </div>

              <div>
                <svg viewBox="0 0 60 50" style="width: 100%; max-height: 52px; fill: none;">
                  <ellipse cx="30" cy="45" rx="19" ry="1.2" fill="#cbd5e1"/>
                  <!-- Body and rear frame with spoiler -->
                  <path d="M 14 43 V 18 c 0 -3 2 -5 5 -5 h 22 c 3 0 5 2 5 5 v 25 z" fill="#ffffff" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round"/>
                  <path d="M 16 13.2 h 28 L 41 15.5 H 19 Z" fill="#ffffff" stroke="#1e293b" stroke-width="0.6"/>
                  <!-- Orange flashing beacons on the spoiler (left and right corners) -->
                  <rect x="17" y="11.2" width="3" height="2" rx="0.5" fill="#f59e0b" stroke="#d97706" stroke-width="0.4"/>
                  <rect x="40" y="11.2" width="3" height="2" rx="0.5" fill="#f59e0b" stroke="#d97706" stroke-width="0.4"/>
                  <!-- Tinted back windshield with wiper -->
                  <rect x="17" y="16" width="26" height="11" rx="1.5" fill="#1e293b" opacity="0.85" stroke="#1e293b" stroke-width="0.5"/>
                  <line x1="30" y1="25" x2="38" y2="25.5" stroke="#475569" stroke-width="0.6"/>
                  <!-- Green horizontal stripe on tailgate -->
                  <rect x="14" y="29" width="32" height="1.5" fill="#10b981"/>
                  <!-- Green cross on target location (RIGHT side, from photo) -->
                  <path d="M 37.5 29.7 h 3 v -1.2 h 1.2 v 1.2 h 3 v 1.2 h -3 v 1.2 h -1.2 v -1.2 h -3 z" fill="#10b981"/>
                  <!-- Hyundai silver logo -->
                  <ellipse cx="30" cy="31" rx="1.5" ry="1" fill="none" stroke="#94a3b8" stroke-width="0.4"/>
                  <!-- Silver back door handle -->
                  <rect x="28" y="32.5" width="4" height="0.8" rx="0.2" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.3"/>
                  <!-- Hyundai and H1 chrome badge decals look alike -->
                  <rect x="17.5" y="31.2" width="3.5" height="0.5" fill="#cbd5e1" />
                  <rect x="39" y="31.2" width="3.5" height="0.5" fill="#cbd5e1" />
                  <!-- Tall red outer vertical taillights -->
                  <path d="M 14 24 h 2.5 V 38 H 14 Z" fill="#ef4444" stroke="#1e293b" stroke-width="0.5"/>
                  <rect x="14" y="27" width="2.5" height="3" fill="#f59e0b"/>
                  <path d="M 43.5 24 H 46 V 38 H 43.5 Z" fill="#ef4444" stroke="#1e293b" stroke-width="0.5"/>
                  <rect x="43.5" y="27" width="2.5" height="3" fill="#f59e0b"/>
                  <!-- Paraguayan license plate "AAUD 717" with blue top banner -->
                  <rect x="22" y="35" width="16" height="5.5" rx="0.5" fill="#f8fafc" stroke="#1e293b" stroke-width="0.6"/>
                  <rect x="22.2" y="35.2" width="15.6" height="5.1" fill="none" stroke="#3b82f6" stroke-width="0.2"/>
                  <text x="30" y="38" font-size="2.5" font-weight="900" text-anchor="middle" fill="#1e293b" letter-spacing="0.1">AAUD 717</text>
                  <text x="30" y="39.7" font-size="0.8" font-weight="bold" text-anchor="middle" fill="#64748b">PARAGUAY</text>
                </svg>
                <div style="font-size: 8.5px; font-weight: bold; margin-top: 2px;">Vista Posterior</div>
              </div>

              <div>
                <svg viewBox="0 0 120 50" style="width: 100%; max-height: 52px; fill: none;">
                  <ellipse cx="28" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                  <ellipse cx="92" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                  <!-- Base Body Shell (white) -->
                  <path d="M 108 37 h -12 L 95 35 h -11 l -1 2 h -51 l -1 -2 h -11 l -1 2 h -10 V 16 c 0 -2 1 -3 3 -3 H 80 L 96 16 L 107 28 c 1 1 1 3 1 4 z" fill="#ffffff" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round"/>
                  <!-- Green horizontal stripe -->
                  <rect x="11" y="29.5" width="97" height="2" fill="#10b981"/>
                  <!-- Green cross on sliding door -->
                  <path d="M 60 22 h 4 v -3 h 2 v 3 h 4 v 2 h -4 v 3 h -2 v -3 h -4 z" fill="#10b981" />
                  <!-- Front wrap-around headlight -->
                  <path d="M 108 32 c 0 -2 -2 -4 -5 -4 c -1 1 0 3 5 4 z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.5"/>
                  <!-- Rear wrap-around taillight -->
                  <path d="M 9 25 c 0 -1 -1 2 -1 8 h 1" fill="#ef4444" stroke="#b91c1c" stroke-width="0.5"/>
                  <!-- Windows (with realistic dark glass tint) -->
                  <path d="M 94 17 L 81 17 V 25 H 98 H 102 L 94 17 Z" fill="#1e293b" opacity="0.85"/>
                  <rect x="50" y="17" width="28" height="8" rx="1" fill="#1e293b" opacity="0.85"/>
                  <path d="M 47 17 H 15 c -1 0 -2 1 -2 2 v 6 H 47 Z" fill="#1e293b" opacity="0.85"/>
                  <!-- Panel dividing lines -->
                  <path d="M 80 15 v 20.5" stroke="#94a3b8" stroke-width="0.8" />
                  <path d="M 49 15 v 19" stroke="#94a3b8" stroke-width="0.8" />
                  <!-- Green siren bar over front cabin (from the photo) -->
                  <rect x="67" y="10" width="10" height="3.5" rx="1" fill="#10b981" stroke="#047857" stroke-width="0.5"/>
                  <rect x="71" y="13.5" width="2" height="1" fill="#475569" stroke="none"/>
                  <!-- Orange warning beacon over rear spoiler (mirrors left) -->
                  <rect x="12.5" y="12" width="2.5" height="2" rx="0.5" fill="#f59e0b" stroke="#d97706" stroke-width="0.4"/>
                  <!-- Highly realistic 6-spoke alloy wheels (as on the vehicle) -->
                  <circle cx="28" cy="37" r="6" fill="#1e293b"/>
                  <circle cx="28" cy="37" r="3.7" fill="#cbd5e1" stroke="#475569" stroke-width="0.5"/>
                  <circle cx="28" cy="37" r="1.1" fill="#94a3b8"/>
                  <line x1="28" y1="33.3" x2="28" y2="40.7" stroke="#475569" stroke-width="0.6"/>
                  <line x1="24.8" y1="35.15" x2="31.2" y2="38.85" stroke="#475569" stroke-width="0.6"/>
                  <line x1="24.8" y1="38.85" x2="31.2" y2="35.15" stroke="#475569" stroke-width="0.6"/>
                  
                  <circle cx="92" cy="37" r="6" fill="#1e293b"/>
                  <circle cx="92" cy="37" r="3.7" fill="#cbd5e1" stroke="#475569" stroke-width="0.5"/>
                  <circle cx="92" cy="37" r="1.1" fill="#94a3b8"/>
                  <line x1="92" y1="33.3" x2="92" y2="40.7" stroke="#475569" stroke-width="0.6"/>
                  <line x1="88.8" y1="35.15" x2="95.2" y2="38.85" stroke="#475569" stroke-width="0.6"/>
                  <line x1="88.8" y1="38.85" x2="95.2" y2="35.15" stroke="#475569" stroke-width="0.6"/>
                </svg>
                <div style="font-size: 8.5px; font-weight: bold; margin-top: 2px;">Lateral Derecho</div>
              </div>
            </div>
          </div>

          <div style="border: 1.5px solid #000; padding: 6px; font-size: 11px; margin-bottom: 12px; min-height: 30px;">
            <b>Detalle/s observado/s:</b>
            <div style="margin-top: 4px;">${ins.detallesObservados || ""}</div>
          </div>

          <div class="signature-area">
            <div>
              <b>Responsable de control:</b> ${ins.responsable || ins.tecnico || "____________________"}<br/>
              <b>Fecha de impresión:</b> ${new Date().toLocaleDateString()}
            </div>
            <div style="border-top: 1.5px solid #000; width: 45%; text-align: center; padding-top: 5px; font-weight: bold;">
              Firma del responsable (SSO)
            </div>
          </div>

          <div class="footer-text">
            © 2025 | Departamento de Seguridad Industrial y Salud Ocupacional de Frigochaco (REG-SSO-017 / Rev 00)
          </div>

          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDeleteChecklist = async (id: number) => {
    if (isUsuarioRestringido) {
      triggerAlert("Acceso Restringido", "No tiene permisos para eliminar elementos (usuario restringido).");
      return;
    }
    triggerConfirm(
      "Confirmar Eliminación",
      "¿Eliminar esta inspección general y su checklist permanentemente?",
      async () => {
        try {
          const localStr = localStorage.getItem("fc_local_inspecciones");
          if (localStr) {
            try {
              const list = JSON.parse(localStr).filter((item: any) => String(item.id) !== String(id));
              safeSetLocalStorage("fc_local_inspecciones", JSON.stringify(list));
            } catch(e){}
          }
          
          // Optimistic state update
          setInspecciones(prev => {
            const updated = prev.filter(x => String(x.id) !== String(id));
            safeSetLocalStorage("fc_cache_inspecciones", JSON.stringify(updated));
            return updated;
          });

          await fetch(`/api/inspecciones/${id}`, { method: "DELETE" });
        } catch (err) {
          console.error("Error deleting checklist:", err);
        }
      }
    );
  };

  const handleToggleVerificado = async (item: ChecklistMensualItem) => {
    const isChecking = !item.verificado;
    const updated = {
      ...item,
      verificado: isChecking,
      verificadoPor: isChecking ? (usuarioActivo?.nombre || "Técnico SSO") : "",
      fechaVerificacion: isChecking ? new Date().toISOString().slice(0, 10) : ""
    };

    // Update local state and cache immediately for high responsiveness
    setChecklistMensual(prev => prev.map(x => x.id === item.id ? updated : x));
    const cachedStr = localStorage.getItem("fc_cache_checklist_mensual");
    let currentList = cachedStr ? JSON.parse(cachedStr) : [];
    if (!Array.isArray(currentList)) currentList = [];
    const updatedList = currentList.some((x: any) => x.id === item.id)
      ? currentList.map((x: any) => x.id === item.id ? updated : x)
      : [...currentList, updated];
    safeSetLocalStorage("fc_cache_checklist_mensual", JSON.stringify(updatedList));

    // Auto-generate Daily Activity when verification is completed
    if (isChecking) {
      await autoCrearActividadAsociada({
        fecha: updated.fechaVerificacion || new Date().toISOString().slice(0, 10),
        area: updated.area,
        actividad: `Verificación e Inspección de Checklist Mensual SSO Planificado: "${updated.area}".\n\nResponsable Asignado: ${updated.responsable}\nVerificado Por: ${updated.verificadoPor}\nFecha de Planificación: ${updated.fecha}`,
        foto: ""
      }).catch(err => console.error("Error creating associated activity:", err));
    }

    try {
      const res = await fetch(`/api/checklist_mensual/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
      if (!res.ok) {
        console.warn("Could not synchronize verification status with cloud database (possibly due to exceeded free quota). Saved locally.");
        const localCmStr = localStorage.getItem("fc_local_checklist_mensual");
        let localCmList = localCmStr ? JSON.parse(localCmStr) : [];
        if (!Array.isArray(localCmList)) localCmList = [];
        localCmList = localCmList.filter((x: any) => x.id !== updated.id);
        localCmList.push(updated);
        safeSetLocalStorage("fc_local_checklist_mensual", JSON.stringify(localCmList));
      } else {
        const localCmStr = localStorage.getItem("fc_local_checklist_mensual");
        if (localCmStr) {
          try {
            const list = JSON.parse(localCmStr).filter((x: any) => x.id !== updated.id);
            safeSetLocalStorage("fc_local_checklist_mensual", JSON.stringify(list));
          } catch (e) {}
        }
      }
    } catch (err) {
      console.error("Error toggling verification status:", err);
      const localCmStr = localStorage.getItem("fc_local_checklist_mensual");
      let localCmList = localCmStr ? JSON.parse(localCmStr) : [];
      if (!Array.isArray(localCmList)) localCmList = [];
      localCmList = localCmList.filter((x: any) => x.id !== updated.id);
      localCmList.push(updated);
      safeSetLocalStorage("fc_local_checklist_mensual", JSON.stringify(localCmList));
    }
  };

  const handleSaveChecklistMensualItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCmFecha || !newCmResponsable || !newCmArea) {
      triggerAlert("Campos requeridos", "Por favor complete todos los campos obligatorios.");
      return;
    }
    
    const newId = checklistMensualEditItem ? checklistMensualEditItem.id : "cm_" + Date.now();
    const payload: ChecklistMensualItem = {
      id: newId,
      fecha: newCmFecha,
      responsable: newCmResponsable,
      area: newCmArea,
      verificado: checklistMensualEditItem ? checklistMensualEditItem.verificado : false,
      verificadoPor: checklistMensualEditItem ? checklistMensualEditItem.verificadoPor : "",
      fechaVerificacion: checklistMensualEditItem ? checklistMensualEditItem.fechaVerificacion : ""
    };

    // Update local state and cache immediately
    setChecklistMensual(prev => {
      if (checklistMensualEditItem) {
        return prev.map(x => x.id === checklistMensualEditItem.id ? payload : x);
      } else {
        return [...prev, payload];
      }
    });

    const cachedStr = localStorage.getItem("fc_cache_checklist_mensual");
    let list = cachedStr ? JSON.parse(cachedStr) : [];
    if (!Array.isArray(list)) list = [];
    if (checklistMensualEditItem) {
      list = list.map((x: any) => x.id === checklistMensualEditItem.id ? payload : x);
    } else {
      list.push(payload);
    }
    safeSetLocalStorage("fc_cache_checklist_mensual", JSON.stringify(list));

    setShowChecklistMensualFormModal(false);
    setChecklistMensualEditItem(null);
    setNewCmResponsable("");
    setNewCmArea("");

    try {
      let res;
      if (checklistMensualEditItem) {
        res = await fetch(`/api/checklist_mensual/${checklistMensualEditItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/checklist_mensual", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      if (res && res.ok) {
        const localCmStr = localStorage.getItem("fc_local_checklist_mensual");
        if (localCmStr) {
          try {
            const list = JSON.parse(localCmStr).filter((x: any) => x.id !== payload.id);
            safeSetLocalStorage("fc_local_checklist_mensual", JSON.stringify(list));
          } catch (e) {}
        }
      } else {
        console.warn("Could not save item to cloud database (possibly due to exceeded free quota). Saved locally.");
        const localCmStr = localStorage.getItem("fc_local_checklist_mensual");
        let localCmList = localCmStr ? JSON.parse(localCmStr) : [];
        if (!Array.isArray(localCmList)) localCmList = [];
        localCmList = localCmList.filter((x: any) => x.id !== payload.id);
        localCmList.push(payload);
        safeSetLocalStorage("fc_local_checklist_mensual", JSON.stringify(localCmList));
      }
    } catch (err) {
      console.error("Error saving monthly checklist item to cloud database:", err);
      const localCmStr = localStorage.getItem("fc_local_checklist_mensual");
      let localCmList = localCmStr ? JSON.parse(localCmStr) : [];
      if (!Array.isArray(localCmList)) localCmList = [];
      localCmList = localCmList.filter((x: any) => x.id !== payload.id);
      localCmList.push(payload);
      safeSetLocalStorage("fc_local_checklist_mensual", JSON.stringify(localCmList));
    }
  };

  const handleDeleteChecklistMensualItem = (id: string) => {
    triggerConfirm(
      "Eliminar Actividad Planificada",
      "¿Está seguro de eliminar esta actividad planificada?",
      async () => {
        // Delete locally immediately
        setChecklistMensual(prev => prev.filter(x => x.id !== id));
        const cachedStr = localStorage.getItem("fc_cache_checklist_mensual");
        if (cachedStr) {
          try {
            const list = JSON.parse(cachedStr).filter((x: any) => x.id !== id);
            safeSetLocalStorage("fc_cache_checklist_mensual", JSON.stringify(list));
          } catch (e) {}
        }

        try {
          const res = await fetch(`/api/checklist_mensual/${id}`, { method: "DELETE" });
          if (res.ok) {
            // Already updated locally immediately above
          } else {
            console.warn("Could not delete item from cloud database (possibly due to exceeded free quota). Deleted locally.");
          }
        } catch (err) {
          console.error("Error deleting monthly checklist item from cloud:", err);
        }
      }
    );
  };

  const handleSaveBioseguridad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bioFecha) {
      triggerAlert("Campos requeridos", "Por favor ingrese la fecha de verificación.");
      return;
    }
    if (!bioResponsable) {
      triggerAlert("Campos requeridos", "Por favor seleccione o ingrese el responsable.");
      return;
    }

    // Verify if there is any unanswered item
    const missingKeys: string[] = [];
    BIOSEGURIDAD_SECTIONS.forEach(sec => {
      sec.items.forEach(it => {
        if (!bioRespuestas[it.id]) {
          missingKeys.push(it.id);
        }
      });
    });

    if (missingKeys.length > 0) {
      triggerAlert("Formulario Incompleto", "Por favor responda a todos los ítems de verificación del formulario.");
      return;
    }

    const isEdit = !!bioseguridadEditItem;
    const itemId = bioseguridadEditItem?.id || "bio_" + Date.now();
    const payload: BioseguridadChecklist = {
      id: itemId,
      fecha: bioFecha,
      responsable: bioResponsable,
      observaciones: bioObservaciones,
      respuestas: bioRespuestas
    };

    // Save locally immediately for optimistic UI
    setBioseguridadList(prev => {
      const filtered = prev.filter(x => x.id !== itemId);
      return [payload, ...filtered];
    });

    // Update caches
    const cachedStr = localStorage.getItem("fc_cache_bioseguridad");
    let cachedList = cachedStr ? JSON.parse(cachedStr) : [];
    if (!Array.isArray(cachedList)) cachedList = [];
    cachedList = cachedList.filter((x: any) => x.id !== itemId);
    cachedList.unshift(payload);
    safeSetLocalStorage("fc_cache_bioseguridad", JSON.stringify(cachedList));

    setShowBioseguridadModal(false);
    setBioseguridadEditItem(null);

    // Auto-generate Daily Activity associated with this Bioseguridad checklist
    if (!isEdit) {
      autoCrearActividadAsociada({
        fecha: payload.fecha,
        area: "Laboratorio (Bioseguridad FOR-802-04)",
        actividad: `Realización de Verificación de Bioseguridad (FOR-802-04) en el sector de Laboratorio.\n\nResponsable: ${payload.responsable}\nObservaciones: ${payload.observaciones || "Sin observaciones específicas."}`,
        foto: ""
      }).catch(err => console.error("Error creating associated activity:", err));
    }

    // Auto-navigate to proper view and date so they see both immediately
    setFechaGlobal(payload.fecha);
    setSeguridadPage("checklist_mensual");
    setChecklistMensualViewTab("bioseguridad");

    triggerAlert(
      "Éxito",
      "¡Verificación de Bioseguridad guardada con éxito! Se ha registrado en la sección 'Verificación de Bioseguridad (FOR-802-04)' de hoy y se ha auto-creado la Actividad Diaria asociada en el panel de Inicio."
    );

    // Call server API
    (async () => {
      try {
        const method = isEdit ? "PUT" : "POST";
        const url = isEdit ? `/api/bioseguridad/${itemId}` : "/api/bioseguridad";
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          // Successful cloud save, trigger background refetch
          fetchData();
        } else {
          // Save to local queue
          const localBioStr = localStorage.getItem("fc_local_bioseguridad");
          let localBioList = localBioStr ? JSON.parse(localBioStr) : [];
          if (!Array.isArray(localBioList)) localBioList = [];
          localBioList = localBioList.filter((x: any) => x.id !== itemId);
          localBioList.push(payload);
          safeSetLocalStorage("fc_local_bioseguridad", JSON.stringify(localBioList));
        }
      } catch (err) {
        console.error("Error saving bioseguridad checklist:", err);
        const localBioStr = localStorage.getItem("fc_local_bioseguridad");
        let localBioList = localBioStr ? JSON.parse(localBioStr) : [];
        if (!Array.isArray(localBioList)) localBioList = [];
        localBioList = localBioList.filter((x: any) => x.id !== itemId);
        localBioList.push(payload);
        safeSetLocalStorage("fc_local_bioseguridad", JSON.stringify(localBioList));
      }
    })();
  };

  const handleDeleteBioseguridad = (id: string) => {
    triggerConfirm(
      "Eliminar Verificación de Bioseguridad",
      "¿Está seguro de eliminar esta verificación de bioseguridad?",
      async () => {
        // Delete locally immediately
        setBioseguridadList(prev => prev.filter(x => x.id !== id));
        const cachedStr = localStorage.getItem("fc_cache_bioseguridad");
        if (cachedStr) {
          try {
            const list = JSON.parse(cachedStr).filter((x: any) => x.id !== id);
            safeSetLocalStorage("fc_cache_bioseguridad", JSON.stringify(list));
          } catch (e) {}
        }

        try {
          const res = await fetch(`/api/bioseguridad/${id}`, { method: "DELETE" });
          if (res.ok) {
            // Success
          } else {
            console.warn("Could not delete from cloud. Deleted locally.");
          }
        } catch (err) {
          console.error("Error deleting bioseguridad checklist:", err);
        }
      }
    );
  };

  const handleResetChecklistMensual = () => {
    triggerConfirm(
      "Restablecer Planificación",
      "¿Desea restablecer la planificación al checklist estándar para Julio 2026? Se borrará la planificación actual de este módulo.",
      async () => {
        try {
          const res = await fetch("/api/config/seed_checklist", { method: "POST" });
          if (res.ok) {
            fetchData();
            triggerAlert("Éxito", "Planificación restablecida con éxito para Julio 2026.");
          } else {
            // Seed locally as fallback
            setChecklistMensual(JULIO_STANDARD_PLAN);
            safeSetLocalStorage("fc_cache_checklist_mensual", JSON.stringify(JULIO_STANDARD_PLAN));
            
            const data = await res.json().catch(() => ({}));
            const isQuotaExceeded = data.error && (data.error.includes("cuota") || data.error.includes("límite") || data.error.includes("Quota"));
            if (isQuotaExceeded) {
              triggerAlert(
                "Límite de Base de Datos Excedido",
                "Se ha alcanzado el límite de lectura/escritura diario gratuito en Google Cloud Firestore. Para su comodidad, el Checklist Estándar de Julio 2026 se ha cargado LOCALMENTE de manera exitosa en este navegador para que pueda realizar y completar su planificación sin interrupciones."
              );
            } else {
              triggerAlert("Éxito (Local)", "La planificación se ha restablecido de manera local.");
            }
          }
        } catch (err) {
          console.error("Error seeding monthly checklist:", err);
          // Seed locally as fallback
          setChecklistMensual(JULIO_STANDARD_PLAN);
          safeSetLocalStorage("fc_cache_checklist_mensual", JSON.stringify(JULIO_STANDARD_PLAN));
          triggerAlert("Éxito (Local)", "La planificación se ha restablecido localmente debido a una falla de conexión.");
        }
      }
    );
  };

  const handleImprimirChecklist = (ins: InspeccionChecklist) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      triggerAlert("Ventana emergente bloqueada", "Habilite las ventanas emergentes para poder imprimir esta inspección.");
      return;
    }
    const respValues = Object.values(ins.respuestas);
    const siCount = respValues.filter(v => v === "SI").length;
    const noCount = respValues.filter(v => v === "NO").length;
    const naCount = respValues.filter(v => v === "N/A").length;

    const isExterno = ins.tipoInspeccion === "externo";
    const cats = isExterno
      ? TRABAJO_EXTERNO_MASTER_CATEGORIES
      : CHECKLIST_CATEGORIES;

    let itemsHtml = "";
    cats.forEach(cat => {
      // For external, or based on preference, we skip printing unanswered items
      const markedItems = cat.items.filter(item => ins.respuestas[item.key] !== undefined);
      if (markedItems.length === 0) return; // Skip empty categories

      itemsHtml += `
        <div style="margin-top: 15px; border-bottom: 2px solid #ef4444; padding-bottom: 4px; font-weight: bold; color: #1e293b; font-size: 11px;">
          ${cat.title}
        </div>
        <table style="width: 100%; border-collapse: collapse; margin-top: 5px; font-size: 10px;">
          <thead>
            <tr style="background-color: #f8fafc; border-bottom: 1px solid #cbd5e1; text-align: left;">
              <th style="padding: 4px; width: 70%;">Requisito / Ítem Evaluado</th>
              <th style="padding: 4px; width: 10%; text-align: center;">SI</th>
              <th style="padding: 4px; width: 10%; text-align: center;">NO</th>
              <th style="padding: 4px; width: 10%; text-align: center;">N/A</th>
            </tr>
          </thead>
          <tbody>
      `;
      markedItems.forEach(item => {
        const value = ins.respuestas[item.key] || "-";
        const isSi = value === "SI";
        const isNo = value === "NO";
        const isNa = value === "N/A";
        const linkedDes = ins.desviosAsociados?.[item.key] ? ` <span style="background-color: #ffe000; color: #000000; padding: 1.5px 5px; border-radius: 3px; font-size: 8.5px; font-weight: bold; font-family: monospace; border: 1.5px solid #000000; -webkit-print-color-adjust: exact; print-color-adjust: exact; display: inline-block; margin-left: 5px;">Vinculado a ${ins.desviosAsociados[item.key]}</span>` : "";

        itemsHtml += `
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 4px; color: #334155;">
              ${item.text} ${linkedDes}
            </td>
            <td style="padding: 4px; text-align: center; font-weight: bold; color: ${isSi ? '#15803d' : '#94a3b8'};">
              ${isSi ? "✔" : ""}
            </td>
            <td style="padding: 4px; text-align: center; font-weight: bold; color: ${isNo ? '#b91c1c' : '#94a3b8'};">
              ${isNo ? "✘" : ""}
            </td>
            <td style="padding: 4px; text-align: center; font-weight: bold; color: ${isNa ? '#475569' : '#94a3b8'};">
              ${isNa ? "○" : ""}
            </td>
          </tr>
        `;
      });
      itemsHtml += `</tbody></table>`;
    });

    printWindow.document.write(`
      <html>
        <head>
          <title>Inspección de SSO - ${isExterno ? 'TRABAJO EXTERNO (' + ins.tipoTrabajoExterno + ')' : 'PRODUCCIÓN'} - Sector ${ins.sector}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 25px; color: #334155; line-height: 1.3; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 15px; font-size: 11px; background-color: #f8fafc; padding: 10px; border-radius: 8px; border: 1px solid #e2e8f0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            @media print {
              * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            }
          </style>
        </head>
        <body>
          <!-- Form Header according to REG-SSO-004 -->
          <table style="width: 100%; border-collapse: collapse; border: 1.5px solid #000; margin-bottom: 15px; font-family: Arial, sans-serif;">
            <tr>
              <td style="width: 30%; border: 1.5px solid #000; text-align: center; padding: 8px; vertical-align: middle;">
                <img src="/frigochaco_logo.png" alt="FRIGOCHACO" style="max-height: 38px; max-width: 100%; display: block; margin: 0 auto 4px auto;" onError="this.style.display='none'" />
                <div style="font-size: 8px; font-weight: bold; color: #000; letter-spacing: -0.2px;">COOP. COL. MULT. FERNHEIM LTDA.</div>
              </td>
              <td style="width: 45%; border: 1.5px solid #000; text-align: center; padding: 8px; vertical-align: middle;">
                <div style="font-size: 11px; font-weight: bold; color: #000; margin-bottom: 2px; letter-spacing: 0.5px;">FORMULARIO</div>
                <div style="font-size: 12px; font-weight: bold; color: #000; line-height: 1.25; letter-spacing: 0.2px;">CHECKLIST DE SEGURIDAD Y SALUD</div>
                <div style="font-size: 12px; font-weight: bold; color: #ef4444; line-height: 1.25; letter-spacing: 0.2px;">
                  ${isExterno ? 'TRABAJO EXTERNO - ' + (ins.tipoTrabajoExterno || '').toUpperCase() : 'ÁREA DE PRODUCCIÓN'}
                </div>
              </td>
              <td style="width: 25%; border: 1.5px solid #000; text-align: center; padding: 8px; vertical-align: middle; font-size: 10px; color: #000; line-height: 1.4;">
                <div>CODIGO: <span style="font-weight: bold;">REG-SSO-004</span></div>
                <div>REV: <span style="font-weight: bold;">01</span></div>
                <div>FECHA: <span style="font-weight: bold;">22/08/2025</span></div>
              </td>
            </tr>
          </table>

          <div class="meta-grid">
            <div><b>Sector / Área Evaluada:</b> ${ins.sector}</div>
            <div><b>Técnico Inspector:</b> ${ins.tecnico}</div>
            <div><b>Tipo de Inspección:</b> ${isExterno ? 'Trabajo Externo (' + ins.tipoTrabajoExterno + ')' : 'Producción'}</div>
            <div><b>Fecha de Inspección:</b> ${ins.fecha}</div>
            <div style="grid-column: span 2;"><b>Resultado General:</b> ${siCount} SI, ${noCount} NO, ${naCount} N/A</div>
          </div>

          ${itemsHtml}

          ${ins.observaciones ? `
            <div style="margin-top: 15px; padding: 8px; background-color: #f8fafc; border-left: 4px solid #ef4444; border-radius: 4px; font-size: 10px; border: 1px solid #e2e8f0; border-left-width: 4px;">
              <b>Observaciones Generales de la Inspección:</b><br/>
              <span style="font-style: italic; color: #475569;">${ins.observaciones}</span>
            </div>
          ` : ""}

          <div style="margin-top: 40px; display: flex; justify-content: space-between; font-size: 10px; color: #64748b;">
            <div style="border-top: 1px solid #cbd5e1; width: 40%; text-align: center; padding-top: 5px;">
              Firma y Aclaración de SSO
            </div>
            <div style="border-top: 1px solid #cbd5e1; width: 40%; text-align: center; padding-top: 5px;">
              Firma y Aclaración Responsable de Área
            </div>
          </div>

          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Add / Close/Delete for Salud Registros
  const handleAddSaludRegistro = async (shouldPrint?: boolean) => {
    if (!saludColabSeleccionado) {
      triggerAlert("Campos requeridos", "Seleccione un colaborador antes de guardar.");
      return;
    }
    if (!saludMedico) {
      triggerAlert("Campos requeridos", "Seleccione el profesional de salud que asiste.");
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

    const resetStates = () => {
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
    };

    const tempId = Date.now();

    // 1. Unconditionally save to local list first (Offline-First!)
    const localStr = localStorage.getItem("fc_local_salud_registros");
    let localList = [];
    if (localStr) {
      try { localList = JSON.parse(localStr); } catch(ee){}
    }
    const localDoc = { ...payload, id: tempId, localOnly: true };
    localList.unshift(localDoc);
    safeSetLocalStorage("fc_local_salud_registros", JSON.stringify(localList));

    // 2. Instantly update the React State for maximum responsiveness!
    setSaludRegistros(prev => {
      const updated = [localDoc, ...prev.filter(x => String(x.id) !== String(tempId))];
      safeSetLocalStorage("fc_cache_salud_registros", JSON.stringify(updated));
      return updated;
    });

    // 3. Print instantly on the client side if requested (No latency!)
    if (shouldPrint) {
      imprimirFichaMedica(localDoc);
    }

    // 4. Instantly reset clinical form states and notify user (Zero latency!)
    resetStates();
    triggerAlert("Éxito", "El registro clínico ha sido guardado localmente y se sincronizará en segundo plano.");

    // 5. Perform background server synchronization without blocking the UI
    (async () => {
      try {
        const res = await fetch("/api/salud/registros", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const savedDoc = await res.json().catch(() => ({ ...payload, id: tempId }));
          // Server accepted. Update local state and cache with final server data (clear localOnly)
          setSaludRegistros(prev => {
            const updated = [savedDoc, ...prev.filter(x => String(x.id) !== String(tempId))];
            safeSetLocalStorage("fc_cache_salud_registros", JSON.stringify(updated));
            return updated;
          });
          // Remove from local unsynced salud_registros list
          const curLocalStr = localStorage.getItem("fc_local_salud_registros");
          if (curLocalStr) {
            try {
              const curLocalList = JSON.parse(curLocalStr).filter((item: any) => String(item.id) !== String(tempId));
              safeSetLocalStorage("fc_local_salud_registros", JSON.stringify(curLocalList));
            } catch (e){}
          }
        }
      } catch (err) {
        console.error("Background sync failed for health record, will retry on reload:", err);
      }
    })();
  };

  const handleCerrarSaludRegistro = async (id: number) => {
    triggerConfirm(
      "Confirmar Cierre",
      "¿Cerrar el seguimiento clínico obligatorio de este colaborador?",
      async () => {
        let currentReg = saludRegistros.find(x => x.id === id);
        try {
          setSaludRegistros(prev => {
            const updated = prev.map(x => x.id === id ? { ...x, estado: "Cerrado" } : x);
            safeSetLocalStorage("fc_cache_salud_registros", JSON.stringify(updated));
            return updated;
          });

          const res = await fetch(`/api/salud/registros/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ estado: "Cerrado" })
          });
          if (res.ok) {
            const localStr = localStorage.getItem("fc_local_salud_registros");
            if (localStr) {
              try {
                const list = JSON.parse(localStr).filter((x: any) => x.id !== id);
                safeSetLocalStorage("fc_local_salud_registros", JSON.stringify(list));
              } catch (ee) {}
            }
          } else {
            const localStr = localStorage.getItem("fc_local_salud_registros");
            let localList = [];
            if (localStr) {
              try { localList = JSON.parse(localStr); } catch (ee){}
            }
            const existingLocalIndex = localList.findIndex((x: any) => x.id === id);
            if (existingLocalIndex !== -1) {
              localList[existingLocalIndex] = { ...localList[existingLocalIndex], estado: "Cerrado", localOnly: true };
            } else if (currentReg) {
              localList.unshift({ ...currentReg, estado: "Cerrado", id, localOnly: true });
            }
            safeSetLocalStorage("fc_local_salud_registros", JSON.stringify(localList));
          }
        } catch (e) {
          console.error(e);
          const localStr = localStorage.getItem("fc_local_salud_registros");
          let localList = [];
          if (localStr) {
            try { localList = JSON.parse(localStr); } catch (ee){}
          }
          const existingLocalIndex = localList.findIndex((x: any) => x.id === id);
          if (existingLocalIndex !== -1) {
            localList[existingLocalIndex] = { ...localList[existingLocalIndex], estado: "Cerrado", localOnly: true };
          } else if (currentReg) {
            localList.unshift({ ...currentReg, estado: "Cerrado", id, localOnly: true });
          }
          safeSetLocalStorage("fc_local_salud_registros", JSON.stringify(localList));
        }
      }
    );
  };

  const handleDeleteSaludRegistro = async (id: number) => {
    if (isUsuarioRestringido) {
      triggerAlert("Acceso Restringido", "No tiene permisos para eliminar elementos (usuario restringido).");
      return;
    }
    triggerConfirm(
      "Confirmar Eliminación",
      "¿Eliminar este registro de salud de forma permanente?",
      async () => {
        try {
          const localStr = localStorage.getItem("fc_local_salud_registros");
          if (localStr) {
            try {
              const list = JSON.parse(localStr).filter((item: any) => String(item.id) !== String(id));
              safeSetLocalStorage("fc_local_salud_registros", JSON.stringify(list));
            } catch(e){}
          }
          
          setSaludRegistros(prev => {
            const updated = prev.filter(x => x.id !== id);
            safeSetLocalStorage("fc_cache_salud_registros", JSON.stringify(updated));
            return updated;
          });

          await fetch(`/api/salud/registros/${id}`, { method: "DELETE" });
        } catch (e) {
          console.error(e);
        }
      }
    );
  };

  const resetBaseDatos = async () => {
    triggerConfirm(
      "Limpiar Base de Datos",
      "ATENCIÓN: ¿Seguro que desea limpiar el historial local de actividades, desvíos y registros médicos ocupacionales del servidor?",
      async () => {
        try {
          const res = await fetch("/api/config/reset", { method: "POST" });
          if (res.ok) {
            fetchData();
            triggerAlert("Base de datos limpia", "La base de datos se ha limpiado correctamente.");
          }
        } catch (e) {
          console.error(e);
        }
      }
    );
  };

  const restaurarActividadesEstandar = async () => {
    triggerConfirm(
      "Restablecer Actividades",
      "¿Desea restablecer todas las actividades diarias por defecto de la planta? Esto borrará las actividades actuales e insertará un listado optimizado y realista para el día de hoy y de ayer.",
      async () => {
        try {
          const res = await fetch("/api/config/seed", { method: "POST" });
          if (res.ok) {
            fetchData();
            triggerAlert("Éxito", "¡Se han restablecido de forma exitosa todas las actividades diarias estándares de la planta!");
          } else {
            triggerAlert("Error", "Hubo un error al restablecer las actividades.");
          }
        } catch (e) {
          console.error(e);
          triggerAlert("Error de conexión", "Error de conexión con el servidor.");
        }
      }
    );
  };

  const descargarCopiaSeguridad = async () => {
    try {
      const res = await fetch("/api/config/backup");
      if (!res.ok) throw new Error("Error al obtener la copia de seguridad");
      const data = await res.json();
      
      const fileData = JSON.stringify(data, null, 2);
      const blob = new Blob([fileData], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement("a");
      a.href = url;
      const date = new Date().toISOString().split('T')[0];
      a.download = `copia-seguridad-sso-frigochaco-${date}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      triggerAlert("Error", "Error al descargar la copia de seguridad.");
    }
  };

  const importarCopiaSeguridad = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    triggerConfirm(
      "Importar Copia de Seguridad",
      "¿Está seguro de que desea importar este archivo de respaldo? Toda la información actual (actividades, desvíos, historiales médicos) será reemplazada por los datos del archivo.",
      async () => {
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const text = event.target?.result as string;
            const backupData = JSON.parse(text);

            if (!backupData || typeof backupData !== "object") {
              triggerAlert("Formato Inválido", "El archivo seleccionado no tiene un formato válido.");
              e.target.value = "";
              return;
            }

            const res = await fetch("/api/config/restore", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(backupData),
            });

            if (res.ok) {
              await fetchData();
              triggerAlert("Éxito", "¡La copia de seguridad ha sido importada y restaurada con éxito!");
            } else {
              const errData = await res.json();
              triggerAlert("Error", `Error al restaurar: ${errData.error || "Ocurrió un problema en el servidor"}`);
            }
          } catch (err) {
            console.error(err);
            triggerAlert("Error de procesamiento", "Error al procesar el archivo. Asegúrese de que sea un archivo JSON válido de respaldo de este sistema.");
          }
          e.target.value = "";
        };
        reader.readAsText(file);
      }
    );
  };

  // Print helper dispatchers with generous timeouts to allow mobile devices to update memory, states, and render
  const imprimirFormatoDesvio = (d: Desvio) => {
    setIsPreviewMode(true);
    setPrintFichaTarget(null);
    setPrintResumenType(null);
    setPrintBioseguridadTarget(null);
    setPrintPlanificacionMonth(null);
    setPrintDesvioTarget(d);
    setTimeout(() => {
      try {
        window.print();
      } catch (pe) {
        console.error(pe);
      }
    }, 450);
  };

  const imprimirFichaMedica = (r: SaludRegistro) => {
    setIsPreviewMode(true);
    setPrintDesvioTarget(null);
    setPrintResumenType(null);
    setPrintBioseguridadTarget(null);
    setPrintPlanificacionMonth(null);
    setPrintFichaTarget(r);
    setTimeout(() => {
      try {
        window.print();
      } catch (pe) {
        console.error(pe);
      }
    }, 450);
  };

  const imprimirResumenGestion = (periodo: "semanal" | "mensual" | "anual") => {
    setIsPreviewMode(true);
    setPrintDesvioTarget(null);
    setPrintFichaTarget(null);
    setPrintBioseguridadTarget(null);
    setPrintPlanificacionMonth(null);
    setPrintResumenType(periodo);
    setTimeout(() => {
      try {
        window.print();
      } catch (pe) {
        console.error(pe);
      }
    }, 500);
  };

  const imprimirPlanificacionMensual = (monthStr?: string) => {
    const m = monthStr || checklistMensualMonthFilter || getLocalDateString().slice(0, 7);
    setIsPreviewMode(true);
    setPrintDesvioTarget(null);
    setPrintFichaTarget(null);
    setPrintResumenType(null);
    setPrintBioseguridadTarget(null);
    setPrintPlanificacionMonth(m);
    setTimeout(() => {
      try {
        window.print();
      } catch (pe) {
        console.error(pe);
      }
    }, 450);
  };

  const downloadPDFDirectly = () => {
    // Para asegurar el formato 100% idéntico a la impresión y total compatibilidad,
    // utilizamos el motor de impresión nativo del navegador, el cual permite al usuario
    // seleccionar "Guardar como PDF / Guardar PDF" con la calidad y tipografía idéntica.
    try {
      window.print();
    } catch (pe) {
      console.error(pe);
      triggerAlert("Error de Impresión", "Su navegador no inició la impresión y guardado interactivo.");
    }
  };

  const descargarDocumentoPDFInstante = (tipo: "desvio" | "ficha" | "resumen", targetItem: any) => {
    setIsPreviewMode(true);
    if (tipo === "desvio") {
      setPrintDesvioTarget(targetItem);
      setPrintFichaTarget(null);
      setPrintResumenType(null);
    } else if (tipo === "ficha") {
      setPrintFichaTarget(targetItem);
      setPrintDesvioTarget(null);
      setPrintResumenType(null);
    } else if (tipo === "resumen") {
      setPrintResumenType(targetItem);
      setPrintDesvioTarget(null);
      setPrintFichaTarget(null);
    }

    // Se muestra el diálogo para guardar como PDF/Imprimir con el mismo formato nativo correcto
    setTimeout(() => {
      try {
        window.print();
      } catch (e) {
        console.error("Error al guardar/imprimir:", e);
        triggerAlert("Error", "Su navegador no soporta el guardado nativo directo. Por favor, utilice la opción de Imprimir.");
      }
    }, 450);
  };

  // Filter lists based on states with normalized YYYY-MM-DD dates
  const normFechaGlobal = normalizeDateStr(fechaGlobal);
  const filteredActividades = actividades.filter(a => normalizeDateStr(a.fecha) === normFechaGlobal);
  const filteredDesvios = desvios.filter(d => {
    const isSameDate = normalizeDateStr(d.fecha) === normFechaGlobal;
    if (filtroDesvios === "todos") return isSameDate;
    return isSameDate && d.estado === filtroDesvios;
  });

  const filteredAmbulanciaChecklists = inspecciones
    .filter(ins => ins.tipo === "ambulancia" || (ins.sector && ins.sector.toLowerCase().includes("ambulancia")))
    .filter(ins => {
      const resp = ins.tecnico || ins.responsable || "";
      return resp.toLowerCase().includes(filtroAmbulanciaResp.toLowerCase());
    })
    .filter(ins => {
      if (ins.tipo !== "ambulancia") return true;
      const veh = ins.vehiculo || "";
      const chapa = ins.chapa || "";
      const combined = `${veh} ${chapa}`.toLowerCase();
      return combined.includes(filtroAmbulanciaVehiculo.toLowerCase());
    })
    .filter(ins => {
      if (ins.tipo !== "ambulancia") return true;
      if (filtroAmbulanciaHabilitacion === "TODOS") return true;
      return (ins.habilitacionAlDia || "SI") === filtroAmbulanciaHabilitacion;
    })
    .sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));

  // Active alarms finder (Health followups with Priority "Alta" or deadline of today)
  const listAlarmaSeguimiento = saludRegistros.filter(r => r.prioridad === "Alta" && r.estado === "Activo");
  const listAlarmaSeguridad = desvios.filter(d => d.estado === "Pendiente");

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

  const isPrintingActive = !!(printDesvioTarget || printFichaTarget || printResumenType || printBioseguridadTarget || printPlanificacionMonth);
  const showPreviewScreen = isPreviewMode && isPrintingActive;

  return (
    <div className={`sso-app-root min-h-screen font-sans ${showPreviewScreen ? "bg-slate-800 text-slate-200" : "bg-slate-50 text-slate-800"} print:bg-white print:text-black`}>
      {/* Global CSS style overrides for printing to hide default headers, footers, and page URLs */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media screen {
          .print-desvio-sheet, .print-ficha-sheet, .print-summary-sheet {
            display: block !important;
            margin: 24px auto !important;
            padding: 15mm 15mm !important;
            max-width: 800px !important;
            width: 95% !important;
            background-color: #ffffff !important;
            color: #000000 !important;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4) !important;
            border-radius: 6px !important;
            box-sizing: border-box !important;
          }
          .print-bioseguridad-sheet {
            display: block !important;
            margin: 24px auto !important;
            padding: 2.54cm !important; /* Margen normal de 1 pulgada */
            max-width: 800px !important;
            width: 95% !important;
            background-color: #ffffff !important;
            color: #000000 !important;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4) !important;
            border-radius: 6px !important;
            box-sizing: border-box !important;
            font-family: Calibri, 'Calibri Light', Candara, Segoe, 'Segoe UI', Optima, Arial, sans-serif !important;
            line-height: 1.15 !important;
          }
        }
        @media print {
          @page {
            size: auto;
            margin: 10mm 10mm 10mm 10mm !important;
          }
          html, body, #root, #root > div, .min-h-screen, .sso-app-root {
            height: auto !important;
            min-height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            overflow-x: visible !important;
            overflow-y: visible !important;
            position: static !important;
            background-color: #ffffff !important;
            background: #ffffff !important;
            color: #000000 !important;
            padding: 0 !important;
            margin: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-only-wrapper {
            display: block !important;
            visibility: visible !important;
            position: relative !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            opacity: 1 !important;
            pointer-events: auto !important;
          }
          .print-desvio-sheet, .print-ficha-sheet, .print-summary-sheet, .print-planificacion-sheet {
            display: block !important;
            visibility: visible !important;
            padding: 5mm 5mm !important;
            box-sizing: border-box !important;
            width: 100% !important;
            max-width: 100% !important;
            background-color: #ffffff !important;
            color: #000000 !important;
            margin: 0 auto !important;
            position: relative !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-bioseguridad-sheet {
            display: block !important;
            visibility: visible !important;
            padding: 2.54cm !important; /* Margen normal de 1 pulgada para impresión */
            box-sizing: border-box !important;
            width: 100% !important;
            max-width: 100% !important;
            background-color: #ffffff !important;
            color: #000000 !important;
            margin: 0 auto !important;
            position: relative !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            font-family: Calibri, 'Calibri Light', Candara, Segoe, 'Segoe UI', Optima, Arial, sans-serif !important;
            line-height: 1.15 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-desvio-sheet *, .print-ficha-sheet *, .print-summary-sheet *, .print-planificacion-sheet * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            text-shadow: none !important;
          }
          .print-bioseguridad-sheet * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            text-shadow: none !important;
            font-family: Calibri, 'Calibri Light', Candara, Segoe, 'Segoe UI', Optima, Arial, sans-serif !important;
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

      {/* Printable Preview Floating Header Bar */}
      {showPreviewScreen && (
        <div className="bg-slate-900 border-b border-slate-700 p-4 sticky top-0 z-50 shadow-lg print:hidden">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-3 text-left">
              <div className="w-8 h-8 rounded-full bg-red-650 flex items-center justify-center text-white text-base font-bold shadow animate-bounce">
                🖨️
              </div>
              <div>
                <h1 className="text-sm font-black tracking-wider text-white uppercase font-sans">
                  VISTA PREVIA DEL DOCUMENTO
                </h1>
                <p className="text-[10px] text-slate-400 font-sans">
                  Para guardar como PDF, seleccione <b className="text-amber-400">"Guardar como PDF"</b> en el destino de su impresora.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap lg:flex-nowrap gap-2 w-full sm:w-auto">
              <button
                disabled={pdfLoading}
                onClick={downloadPDFDirectly}
                className="flex-grow sm:flex-initial py-2 px-4 bg-green-600 hover:bg-green-700 active:scale-95 disabled:bg-slate-750 text-white text-[11px] font-black rounded-lg shadow-lg hover:shadow-green-500/20 active:shadow-none transition flex items-center justify-center gap-1.5 animate-pulse"
              >
                {pdfLoading ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Generando PDF...</span>
                  </>
                ) : (
                  <>
                    <span>📥</span>
                    <span>Descargar PDF (Celular/PC)</span>
                  </>
                )}
              </button>
              <button
                disabled={pdfLoading}
                onClick={() => {
                  try {
                    window.print();
                  } catch (e) {
                    console.error("Error al imprimir:", e);
                  }
                }}
                className="flex-grow sm:flex-initial py-2 px-4 bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-50 text-white text-[11px] font-bold rounded-lg shadow-md transition flex items-center justify-center gap-1"
              >
                <span>🖨️</span>
                <span>Imprimir Directo</span>
              </button>
              <button
                type="button"
                disabled={pdfLoading}
                onClick={() => {
                  setPrintDesvioTarget(null);
                  setPrintFichaTarget(null);
                  setPrintResumenType(null);
                  setPrintBioseguridadTarget(null);
                  setPrintPlanificacionMonth(null);
                }}
                className="flex-grow sm:flex-initial py-2 px-4 bg-slate-700 hover:bg-slate-600 active:scale-95 border border-slate-650 text-slate-200 text-[11px] font-bold rounded-lg shadow-md transition"
              >
                Cerrar Vista Previa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. Main Web Experience Layout Wrapper */}
      {!showPreviewScreen && (
        <div className="web-layout print:hidden">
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
          {listAlarmaSeguimiento.length > 0 && moduloActivo === "salud" && (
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

          {/* Active Alarms Bar for Pending Security Deviations */}
          {listAlarmaSeguridad.length > 0 && moduloActivo === "seguridad" && (
            <div className="bg-red-700 text-white px-4 py-2 font-semibold text-xs md:text-sm flex justify-between items-center z-50 print:hidden animate-pulse border-t border-red-800">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-200 animate-bounce" />
                <span>ALARMA DE SEGURIDAD: {listAlarmaSeguridad.length} desvío/s de seguridad PENDIENTE/S de solución</span>
              </div>
              <button onClick={() => setShowAlarmaSeguridadModal(true)} className="underline font-bold hover:text-red-100 transition">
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
                    onClick={() => setSeguridadPage("ambulancia")}
                    className={`w-full py-2.5 px-4 font-bold text-sm rounded-lg flex items-center gap-3 transition ${seguridadPage === "ambulancia" ? "bg-red-600 text-white shadow" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"}`}
                  >
                    <span className="text-base leading-none">🚑</span> Controles de Ambulancia
                  </button>
                  <button
                    onClick={() => setSeguridadPage("resumen")}
                    className={`w-full py-2.5 px-4 font-bold text-sm rounded-lg flex items-center gap-3 transition ${seguridadPage === "resumen" ? "bg-red-600 text-white shadow" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"}`}
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-600" /> Resumen de Gestión
                  </button>
                  <button
                    onClick={() => setSeguridadPage("checklist_mensual")}
                    className={`w-full py-2.5 px-4 font-bold text-sm rounded-lg flex items-center gap-3 transition ${seguridadPage === "checklist_mensual" ? "bg-red-600 text-white shadow" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"}`}
                  >
                    <ClipboardCheck className="w-4 h-4 text-red-600" /> Planificación Mensual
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
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                          <div>
                            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                              <FileText className="w-5 h-5 text-red-600" />
                              Registro de Actividades Diarias
                            </h2>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <span className="text-xs font-semibold text-slate-500">Jornada en pantalla:</span>
                              <input
                                type="date"
                                value={normFechaGlobal}
                                onChange={e => setFechaGlobal(e.target.value)}
                                className="bg-red-50 hover:bg-red-100 border border-red-300 font-extrabold text-red-700 px-2.5 py-1 rounded-lg text-xs outline-none cursor-pointer shadow-sm transition"
                              />
                              <span className="text-[11px] font-bold text-slate-400">({formatDisplayDate(normFechaGlobal)})</span>
                            </div>
                          </div>
                          <button onClick={() => {
                            setEditingActividadId(null);
                            setNewActFecha(normFechaGlobal || getLocalDateString());
                            setNewActHora(new Date().toTimeString().slice(0, 5));
                            setNewActTexto("");
                            setNewActArea("");
                            setNewActFoto("");
                            setShowActividadModal(true);
                          }} className="py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow self-start sm:self-auto">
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
                                  <td colSpan={4} className="p-6 text-center text-slate-500">
                                    <div className="max-w-md mx-auto space-y-3">
                                      <p className="font-semibold text-sm text-slate-600">
                                        Sin actividades registradas para el <span className="font-bold text-slate-800">{formatDisplayDate(normFechaGlobal)}</span>.
                                      </p>
                                      {actividades.length > 0 && (
                                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-2">
                                          <p className="font-medium text-slate-700">
                                            Existen <strong>{actividades.length}</strong> actividades en el historial. Seleccione una fecha para visualizarla en este módulo:
                                          </p>
                                          <div className="flex flex-wrap justify-center gap-2 pt-1">
                                            {Array.from(new Set(actividades.map(a => normalizeDateStr(a.fecha)).filter(Boolean)))
                                              .sort((a, b) => b.localeCompare(a))
                                              .slice(0, 6)
                                              .map(f => (
                                                <button
                                                  key={f}
                                                  onClick={() => setFechaGlobal(f)}
                                                  className="px-2.5 py-1 bg-white hover:bg-red-50 text-slate-700 hover:text-red-700 font-bold border border-slate-300 hover:border-red-300 rounded-lg transition shadow-sm text-[11px] flex items-center gap-1"
                                                >
                                                  📅 {formatDisplayDate(f)} ({actividades.filter(x => normalizeDateStr(x.fecha) === f).length})
                                                </button>
                                              ))}
                                            <button
                                              onClick={() => setSeguridadPage("actividades")}
                                              className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold border border-red-200 rounded-lg transition shadow-sm text-xs flex items-center gap-1"
                                            >
                                              📋 Ver Historial Completo ({actividades.length})
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ) : (
                                filteredActividades.map(act => (
                                  <tr key={act.id} className="border-b hover:bg-slate-50 animate-fade-in">
                                    <td className="p-3 font-semibold text-red-600 vertical-align-top">{act.hora}</td>
                                    <td className="p-3">
                                      <div className="whitespace-pre-wrap font-medium">{act.actividad}</div>
                                      {act.foto && (
                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                          {getFotosList(act.foto).map((fUrl, idx) => (
                                            <div 
                                              key={idx}
                                              className="relative group cursor-zoom-in w-12 h-12 rounded-lg overflow-hidden border border-slate-200 shadow-sm flex-shrink-0"
                                              onClick={() => setActiveLightboxImg(fUrl)}
                                            >
                                              <img src={fUrl} alt={`Evidencia Actividad ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <span className="text-[8px] text-white font-bold bg-black/75 px-1 rounded">Ver</span>
                                              </div>
                                            </div>
                                          ))}
                                          <span className="text-[10px] text-slate-400 font-semibold uppercase font-mono">({getFotosList(act.foto).length} {getFotosList(act.foto).length > 1 ? "Fotos" : "Foto"})</span>
                                        </div>
                                      )}
                                    </td>
                                    <td className="p-3 font-medium text-slate-600">{act.area || "-"}</td>
                                    <td className="p-3 text-right">
                                      {!isUsuarioRestringido && (
                                        <div className="flex items-center justify-end gap-2">
                                          <button onClick={() => handleEditActividad(act)} className="text-slate-400 hover:text-amber-600 transition" title="Editar">
                                            <Edit className="w-4 h-4" />
                                          </button>
                                          <button onClick={() => handleDeleteActividad(act.id)} className="text-slate-400 hover:text-red-600 transition" title="Eliminar">
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        </div>
                                      )}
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

                       {/* Deviations / Inspections layout */}
                      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                          <div>
                            <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
                              <ClipboardCheck className="w-5 h-5 text-red-600" /> Inspección General de SSO
                            </h2>
                            <p className="text-xs text-slate-400 mt-1">Gestione checklists de seguridad e informe desvíos del sector.</p>
                          </div>
                          <button 
                            onClick={() => setShowInspeccionChoiceModal(true)} 
                            className="py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg active:scale-95 duration-100 self-start sm:self-auto"
                          >
                            <Plus className="w-4 h-4" /> Registrar Inspección
                          </button>
                        </div>

                        {/* Navigation Tabs */}
                        <div className="flex border-b border-slate-100 mb-6 font-semibold text-xs text-slate-400">
                          <button
                            onClick={() => setInspeccionTab("desvios")}
                            className={`pb-3 px-4 border-b-2 transition ${inspeccionTab === "desvios" ? "border-red-600 text-slate-800 font-extrabold" : "border-transparent hover:text-slate-600"}`}
                          >
                            ⚠️ Desvíos Detectados ({desvios.filter(d => normalizeDateStr(d.fecha) === normFechaGlobal).length})
                          </button>
                          <button
                            onClick={() => setInspeccionTab("checklists")}
                            className={`pb-3 px-4 border-b-2 transition ${inspeccionTab === "checklists" ? "border-red-600 text-slate-800 font-extrabold" : "border-transparent hover:text-slate-600"}`}
                          >
                            📋 Checklists de Seguridad ({inspecciones.filter(ins => normalizeDateStr(ins.fecha) === normFechaGlobal).length})
                          </button>
                        </div>

                        {inspeccionTab === "desvios" ? (
                          <>
                            <div className="flex gap-2 mb-4 text-xs font-semibold">
                              <button onClick={() => setFiltroDesvios("todos")} className={`px-3 py-1.5 rounded-full transition ${filtroDesvios === "todos" ? "bg-red-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                                Todos ({desvios.filter(d => normalizeDateStr(d.fecha) === normFechaGlobal).length})
                              </button>
                              <button onClick={() => setFiltroDesvios("Pendiente")} className={`px-3 py-1.5 rounded-full transition ${filtroDesvios === "Pendiente" ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                                Pendientes ({desvios.filter(d => normalizeDateStr(d.fecha) === normFechaGlobal && d.estado === "Pendiente").length})
                              </button>
                              <button onClick={() => setFiltroDesvios("Solucionado")} className={`px-3 py-1.5 rounded-full transition ${filtroDesvios === "Solucionado" ? "bg-green-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                                Solucionados ({desvios.filter(d => normalizeDateStr(d.fecha) === normFechaGlobal && d.estado === "Solucionado").length})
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
                                      <div className="flex flex-col gap-3 mt-3">
                                        {des.foto && (
                                          <div className="space-y-1">
                                            <span className="block text-[10px] uppercase font-bold text-slate-500">Foto Evidencia Inicial ({getFotosList(des.foto).length})</span>
                                            <div className="flex flex-wrap gap-2">
                                              {getFotosList(des.foto).map((fUrl, idx) => (
                                                <div 
                                                  key={idx}
                                                  className="relative group cursor-zoom-in w-20 h-20 rounded-lg overflow-hidden border border-slate-200 shadow-sm flex-shrink-0"
                                                  onClick={() => setActiveLightboxImg(fUrl)}
                                                >
                                                  <img src={fUrl} alt={`Evidencia Inicial ${idx+1}`} className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <span className="text-[9px] text-white font-bold bg-black/60 px-1 py-0.5 rounded">Ver</span>
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        )}
                                        {des.fotoResolucion && (
                                          <div className="space-y-1">
                                            <span className="block text-[10px] uppercase font-bold text-green-600">Foto Prueba Solución ({getFotosList(des.fotoResolucion).length})</span>
                                            <div className="flex flex-wrap gap-2">
                                              {getFotosList(des.fotoResolucion).map((fUrl, idx) => (
                                                <div 
                                                  key={idx}
                                                  className="relative group cursor-zoom-in w-20 h-20 rounded-lg overflow-hidden border border-green-200 shadow-sm flex-shrink-0"
                                                  onClick={() => setActiveLightboxImg(fUrl)}
                                                >
                                                  <img src={fUrl} alt={`Prueba Solución ${idx+1}`} className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <span className="text-[9px] text-white font-bold bg-green-900/80 px-1 py-0.5 rounded">Ver</span>
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-1 gap-2 w-full md:w-40 flex-shrink-0 mt-2 md:mt-0">
                                      {des.estado === "Pendiente" && (
                                        <button onClick={() => handleResolverDesvio(des.id)} className="col-span-2 md:col-span-1 py-1.5 px-3 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold transition">
                                          Definir Solución
                                        </button>
                                      )}
                                      <button onClick={() => handleEditDesvio(des)} className="py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1">
                                        <Edit className="w-3 h-3" /> Editar
                                      </button>
                                      <button 
                                        onClick={() => descargarDocumentoPDFInstante("desvio", des)} 
                                        disabled={pdfLoading}
                                        className="py-1.5 px-3 bg-green-50 border border-green-200 hover:bg-green-150 disabled:bg-slate-100 disabled:text-slate-400 text-green-700 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1 active:scale-95 transition shadow-sm"
                                      >
                                        📥 Guardar PDF
                                      </button>
                                      <button 
                                        onClick={() => imprimirFormatoDesvio(des)} 
                                        disabled={pdfLoading}
                                        className="py-1.5 px-3 border border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-slate-600 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                                      >
                                        🖨️ Imprimir
                                      </button>
                                      <button 
                                        onClick={() => handleDeleteDesvio(des.id)} 
                                        className="py-1.5 px-3 bg-red-50 border border-red-100 hover:bg-red-200 hover:border-red-300 text-red-600 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 col-span-2 md:col-span-1"
                                      >
                                        🗑️ Eliminar
                                      </button>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          </>
                        ) : (
                          <div className="space-y-4 animate-fade-in">
                            {inspecciones.filter(ins => normalizeDateStr(ins.fecha) === normFechaGlobal).length === 0 ? (
                              <p className="text-slate-400 text-sm text-center py-6">No se han registrado checklists de seguridad para esta fecha.</p>
                            ) : (
                              <div className="grid gap-4">
                                {inspecciones.filter(ins => normalizeDateStr(ins.fecha) === normFechaGlobal).sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0)).map(ins => {
                                  if (ins.tipo === "ambulancia") {
                                    return (
                                      <div key={ins.id} className="border border-red-200 hover:border-red-400 rounded-xl p-4 transition bg-red-50/10 flex flex-col md:flex-row gap-4 justify-between items-start animate-fade-in text-xs">
                                        <div className="space-y-1.5 flex-1 w-full border-l-4 border-red-600 pl-3">
                                          <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-[10px] uppercase font-extrabold bg-red-600 text-white px-2.5 py-0.5 rounded-full shadow-sm">
                                              🚑 CONTROL DE AMBULANCIA (REG-SSO-017)
                                            </span>
                                            {ins.localOnly && (
                                              <span className="text-[10px] uppercase font-black bg-amber-500 text-white px-2.5 py-0.5 rounded-full shadow-sm animate-pulse">
                                                ⚠️ GUARDADO LOCAL
                                              </span>
                                            )}
                                            <span className="text-slate-500 text-xs">Evaluador: <b>{ins.tecnico}</b></span>
                                            <span className="text-slate-400 text-xs">| Turno: <b>{ins.turno || "N/A"}</b></span>
                                          </div>
                                          
                                          <p className="text-sm font-bold text-slate-800">
                                            Vehículo: <span className="text-red-700 font-extrabold">{ins.vehiculo || "Ambulancia"}</span> | Chapa: <span className="text-slate-600 font-bold">{ins.chapa || "AAUD 717"}</span>
                                          </p>

                                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold mt-1">
                                            <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded border">KM: {ins.kilometraje || "0"} km</span>
                                            <span className={`px-2 py-1 rounded border ${ins.habilitacionAlDia === "SI" ? "bg-green-100 text-green-700 border-green-200" : "bg-red-105 text-red-700 border-red-200"}`}>Habilitación: {ins.habilitacionAlDia || "SI"}</span>
                                            <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded border">Combustible: {ins.combustible || "N/A"}</span>
                                            <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded border">Vence: {ins.fechaVencimientoHabilitacion?.slice(0, 10) || "N/A"}</span>
                                          </div>

                                          {ins.observaciones && (
                                            <p className="text-xs text-slate-650 italic bg-white border border-slate-100 p-2 rounded mt-2">
                                              &ldquo;{ins.observaciones}&rdquo;
                                            </p>
                                          )}
                                        </div>

                                        <div className="flex md:flex-col gap-2 w-full md:w-36 flex-shrink-0">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setSelectedChecklistForView(ins);
                                              setShowViewAmbulanciaModal(true);
                                            }}
                                            className="flex-1 py-1.5 px-3 bg-red-650 text-white hover:bg-red-700 rounded-lg text-xs font-bold border border-red-650 text-center transition shadow-sm"
                                          >
                                            👁️ Ver Registro
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleImprimirAmbulancia(ins)}
                                            className="flex-1 py-1.5 px-3 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-center border transition text-slate-700"
                                          >
                                            🖨️ Imprimir
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteChecklist(ins.id)}
                                            className="flex-1 py-1.5 px-3 bg-red-50 hover:bg-red-200 text-red-650 rounded-lg text-xs font-bold text-center transition"
                                          >
                                            🗑️ Eliminar
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  }

                                  const respValues = Object.values(ins.respuestas);
                                  const siCount = respValues.filter(v => v === "SI").length;
                                  const noCount = respValues.filter(v => v === "NO").length;
                                  const naCount = respValues.filter(v => v === "N/A").length;

                                  return (
                                    <div key={ins.id} className="border border-slate-200 hover:border-red-300 rounded-xl p-4 transition bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between items-start">
                                      <div className="space-y-1.5 flex-1 w-full">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className={`text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full ${
                                            ins.tipoInspeccion === "externo"
                                              ? "bg-amber-100 text-amber-800 border border-amber-300 animate-pulse"
                                              : "bg-red-100 text-red-800"
                                          }`}>
                                            {ins.tipoInspeccion === "externo" ? `🚧 Trabajo Externo (${ins.tipoTrabajoExterno})` : "🏭 Checklist de Producción"}
                                          </span>
                                          {ins.localOnly && (
                                            <span className="text-[10px] uppercase font-black bg-amber-500 text-white px-2.5 py-0.5 rounded-full shadow-sm animate-pulse">
                                              ⚠️ GUARDADO LOCAL
                                            </span>
                                          )}
                                          <span className="text-slate-400 text-xs">Evaluador: <b>{ins.tecnico}</b></span>
                                        </div>
                                        
                                        <p className="text-sm font-bold text-slate-800">
                                          Sector/Área: <span className="text-red-700 font-extrabold">{ins.sector}</span>
                                        </p>

                                        <div className="flex gap-2 text-xs font-semibold mt-1">
                                          <span className="bg-green-150 text-green-800 px-2.5 py-0.5 rounded border border-green-200">SI: {siCount}</span>
                                          <span className="bg-rose-100 text-red-800 px-2.5 py-0.5 rounded border border-rose-200">NO: {noCount}</span>
                                          <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded border border-slate-200">N/A: {naCount}</span>
                                        </div>

                                        {ins.observaciones && (
                                          <p className="text-xs text-slate-650 italic bg-white border border-slate-100 p-2 rounded mt-2">
                                            &ldquo;{ins.observaciones}&rdquo;
                                          </p>
                                        )}

                                        {Object.keys(ins.desviosAsociados || {}).length > 0 && (
                                          <div className="mt-2.5 flex flex-wrap gap-1.5 items-center">
                                            <span className="text-[10px] font-extrabold uppercase text-slate-400">Desvíos Generados:</span>
                                            {Object.entries(ins.desviosAsociados || {}).map(([itemKey, desNum]) => (
                                              <span key={itemKey} className="text-[10px] font-mono bg-red-700 text-white font-black px-2 py-0.5 rounded shadow-sm">
                                                {desNum}
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                      </div>

                                      <div className="flex md:flex-col gap-2 w-full md:w-36 flex-shrink-0">
                                        <button
                                          onClick={() => {
                                            setSelectedChecklistForView(ins);
                                            setShowViewChecklistModal(true);
                                          }}
                                          className="flex-1 py-1.5 px-3 bg-red-50 text-red-700 hover:bg-slate-100 rounded-lg text-xs font-bold border border-red-200 text-center transition"
                                        >
                                          👁️ Ver Detalle
                                        </button>
                                        <button
                                          onClick={() => handleImprimirChecklist(ins)}
                                          className="flex-1 py-1.5 px-3 bg-slate-100 hover:bg-slate-250 rounded-lg text-xs font-bold text-center border transition"
                                        >
                                          🖨️ Imprimir
                                        </button>
                                        <button
                                          onClick={() => handleDeleteChecklist(ins.id)}
                                          className="flex-1 py-1.5 px-3 bg-red-50 hover:bg-red-200 text-red-650 rounded-lg text-xs font-bold text-center transition"
                                        >
                                          🗑️ Eliminar
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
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
                            {actividades.length === 0 ? (
                              <tr>
                                <td colSpan={5} className="p-8 text-center text-slate-400 font-medium">
                                  No hay actividades registradas en el historial.
                                </td>
                              </tr>
                            ) : (
                              actividades
                                .slice()
                                .sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0))
                                .map(act => (
                              <tr key={act.id} className="border-b hover:bg-slate-50">
                                <td className="p-3 text-xs font-bold text-slate-600">{act.fecha}</td>
                                <td className="p-3 font-semibold text-red-600">{act.hora}</td>
                                <td className="p-3">
                                  <div className="whitespace-pre-wrap font-medium">{act.actividad}</div>
                                  {act.foto && (
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                      {getFotosList(act.foto).map((fUrl, idx) => (
                                        <div 
                                          key={idx}
                                          className="relative group cursor-zoom-in w-12 h-12 rounded-lg overflow-hidden border border-slate-200 shadow-sm flex-shrink-0"
                                          onClick={() => setActiveLightboxImg(fUrl)}
                                        >
                                          <img src={fUrl} alt={`Evidencia Actividad ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-[8px] text-white font-bold bg-black/75 px-1 rounded">Ver</span>
                                          </div>
                                        </div>
                                      ))}
                                      <span className="text-[10px] text-slate-400 font-semibold uppercase font-mono">({getFotosList(act.foto).length} {getFotosList(act.foto).length > 1 ? "Fotos" : "Foto"})</span>
                                    </div>
                                  )}
                                </td>
                                <td className="p-3 text-slate-500 font-medium">{act.area}</td>
                                <td className="p-3 text-right">
                                  {!isUsuarioRestringido && (
                                    <div className="flex items-center justify-end gap-2">
                                      <button onClick={() => handleEditActividad(act)} className="text-slate-400 hover:text-amber-500" title="Editar">
                                        <Edit className="w-4 h-4" />
                                      </button>
                                      <button onClick={() => handleDeleteActividad(act.id)} className="text-slate-400 hover:text-red-500" title="Eliminar">
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            )))}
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
                          <div key={des.id} className={`border p-4 rounded-xl flex flex-col md:flex-row gap-4 justify-between items-start transition ${des.estado === "Solucionado" ? "border-green-200 bg-green-50/30" : "border-slate-200"}`}>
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
                              <div className="flex flex-col gap-3 mt-3">
                                {des.foto && (
                                  <div className="space-y-1">
                                    <span className="block text-[10px] uppercase font-bold text-slate-500">Foto Evidencia Inicial ({getFotosList(des.foto).length})</span>
                                    <div className="flex flex-wrap gap-2">
                                      {getFotosList(des.foto).map((fUrl, idx) => (
                                        <div 
                                          key={idx}
                                          className="relative group cursor-zoom-in w-16 h-16 rounded-lg overflow-hidden border border-slate-200 shadow-sm flex-shrink-0"
                                          onClick={() => setActiveLightboxImg(fUrl)}
                                        >
                                          <img src={fUrl} alt={`Evidencia Inicial ${idx+1}`} className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-[9px] text-white font-bold bg-black/60 px-1 py-0.5 rounded">Ver</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {des.fotoResolucion && (
                                  <div className="space-y-1">
                                    <span className="block text-[10px] uppercase font-bold text-green-600">Foto Prueba Solución ({getFotosList(des.fotoResolucion).length})</span>
                                    <div className="flex flex-wrap gap-2">
                                      {getFotosList(des.fotoResolucion).map((fUrl, idx) => (
                                        <div 
                                          key={idx}
                                          className="relative group cursor-zoom-in w-16 h-16 rounded-lg overflow-hidden border border-green-200 shadow-sm flex-shrink-0"
                                          onClick={() => setActiveLightboxImg(fUrl)}
                                        >
                                          <img src={fUrl} alt={`Prueba Solución ${idx+1}`} className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                          <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-[9px] text-white font-bold bg-green-900/80 px-1 py-0.5 rounded">Ver</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-1 gap-2 w-full md:w-40 flex-shrink-0 mt-2 md:mt-0">
                              {des.estado === "Pendiente" && (
                                <button onClick={() => handleResolverDesvio(des.id)} className="col-span-2 md:col-span-1 py-1.5 px-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg text-xs transition flex items-center justify-center gap-1">
                                  <CheckCircle className="w-3.5 h-3.5" /> Solucionar
                                </button>
                              )}
                              {!isUsuarioRestringido && (
                                <button onClick={() => handleEditDesvio(des)} className="py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-xs transition flex items-center justify-center gap-1">
                                  <Edit className="w-3 h-3" /> Editar
                                </button>
                              )}
                              <button 
                                onClick={() => descargarDocumentoPDFInstante("desvio", des)} 
                                disabled={pdfLoading}
                                className="py-1.5 px-3 bg-green-50 border border-green-200 hover:bg-green-150 disabled:bg-slate-100 disabled:text-slate-400 text-green-700 font-extrabold rounded-lg text-xs transition flex items-center justify-center gap-1 shadow-sm active:scale-95"
                              >
                                📥 Guardar PDF
                              </button>
                              <button 
                                onClick={() => imprimirFormatoDesvio(des)} 
                                disabled={pdfLoading}
                                className="py-1.5 px-3 border rounded-lg text-xs font-bold hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center gap-1 text-slate-700 transition"
                              >
                                🖨️ Imprimir
                              </button>
                              {!isUsuarioRestringido && (
                                <button 
                                  onClick={() => handleDeleteDesvio(des.id)} 
                                  className="py-1.5 px-3 bg-red-50 border border-red-100 hover:bg-red-200 hover:border-red-300 text-red-600 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 col-span-2 md:col-span-1"
                                >
                                  🗑️ Eliminar
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {seguridadPage === "resumen" && (() => {
                    const refDate = new Date(fechaGlobal + 'T12:00:00');
                    const refYear = refDate.getFullYear();
                    const refMonth = refDate.getMonth();

                    const getDaysBetweenDates = (d1: string, d2: string) => {
                      if (!d1 || !d2) return 0;
                      const t1 = new Date(d1 + 'T12:00:00').getTime();
                      const t2 = new Date(d2 + 'T12:00:00').getTime();
                      return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
                    };

                    const isDateInPeriod = (dateStr: string) => {
                      if (!dateStr) return false;
                      const target = new Date(dateStr + 'T12:00:00');
                      const year = target.getFullYear();
                      const month = target.getMonth();
                      
                      if (resumenSeguridadPeriodo === "anual") {
                        return year === refYear;
                      } else if (resumenSeguridadPeriodo === "mensual") {
                        return year === refYear && month === refMonth;
                      } else {
                        const diff = getDaysBetweenDates(dateStr, fechaGlobal);
                        return diff >= 0 && diff < 7;
                      }
                    };

                    const months = [
                      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
                      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
                    ];
                    
                    const periodLabel = resumenSeguridadPeriodo === "anual" 
                      ? `Año ${refYear}` 
                      : resumenSeguridadPeriodo === "mensual" 
                        ? `${months[refMonth]} de ${refYear}` 
                        : (() => {
                            const startDate = new Date(refDate.getTime() - 6 * 24 * 60 * 60 * 1000);
                            const formatDateLabel = (d: Date) => `${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`;
                            return `Semana del ${formatDateLabel(startDate)} al ${formatDateLabel(refDate)}`;
                          })();

                    const resumenActs = actividades.filter(a => isDateInPeriod(a.fecha));
                    const resumenDesvios = desvios.filter(d => isDateInPeriod(d.fecha));

                    const totalActs = resumenActs.length;
                    const totalDes = resumenDesvios.length;
                    const pendingDes = resumenDesvios.filter(d => d.estado === "Pendiente").length;
                    const solvedDes = resumenDesvios.filter(d => d.estado === "Solucionado").length;
                    const pctResolved = totalDes > 0 ? Math.round((solvedDes / totalDes) * 100) : 100;

                    const solvedWithTime = resumenDesvios.filter(d => d.estado === "Solucionado" && d.fechaResolucion);
                    const avgDays = solvedWithTime.length > 0 
                      ? Math.round(solvedWithTime.reduce((sum, d) => sum + Math.max(0, getDaysBetweenDates(d.fecha, d.fechaResolucion)), 0) / solvedWithTime.length) 
                      : 0;

                    // Pending sorted by priority (Critical, High, Moderate)
                    const pendingDevsList = resumenDesvios
                      .filter(d => d.estado === "Pendiente")
                      .sort((a, b) => {
                        const prioScore = (p: string) => p === "Crítico" ? 3 : p === "Alto" ? 2 : 1;
                        return prioScore(b.prioridad) - prioScore(a.prioridad);
                      });

                    // Solved with delay info
                    const delayedDevsList = resumenDesvios
                      .filter(d => d.estado === "Solucionado")
                      .map(d => {
                        const daysTaken = getDaysBetweenDates(d.fecha, d.fechaResolucion);
                        let daysLate = 0;
                        if (d.fechaLimite && d.fechaResolucion > d.fechaLimite) {
                          daysLate = getDaysBetweenDates(d.fechaLimite, d.fechaResolucion);
                        }
                        return { ...d, daysTaken, daysLate };
                      })
                      .sort((a, b) => (b.daysLate - a.daysLate) || (b.daysTaken - a.daysTaken));

                    return (
                      <div className="space-y-6">
                        {/* Header card with switcher */}
                        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-emerald-600" /> Resumen e Informes de Gestión
                              </h2>
                              <p className="text-xs text-slate-500 mt-1">
                                Generación automática de resúmenes de actividades del departamento, control de vencimiento y análisis de desvíos.
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2 self-start sm:self-center">
                              <button
                                onClick={() => descargarDocumentoPDFInstante("resumen", resumenSeguridadPeriodo)}
                                disabled={pdfLoading}
                                className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-black rounded-lg transition shadow flex items-center justify-center gap-1.5 focus:scale-95 active:scale-95"
                              >
                                <span>📥 Guardar Reporte PDF</span>
                              </button>
                              <button
                                onClick={() => imprimirResumenGestion(resumenSeguridadPeriodo)}
                                disabled={pdfLoading}
                                className="py-2 px-3.5 border border-slate-350 hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 focus:scale-95 active:scale-95"
                              >
                                <span>🖨️ Imprimir</span>
                              </button>
                            </div>
                          </div>

                          {/* Switchers */}
                          <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
                            <button
                              onClick={() => setResumenSeguridadPeriodo("semanal")}
                              className={`py-2 px-2.5 sm:px-4 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 ${resumenSeguridadPeriodo === "semanal" ? "bg-red-600 text-white shadow" : "text-slate-600 hover:bg-slate-50"}`}
                            >
                              📊 Semanal
                            </button>
                            <button
                              onClick={() => setResumenSeguridadPeriodo("mensual")}
                              className={`py-2 px-2.5 sm:px-4 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 ${resumenSeguridadPeriodo === "mensual" ? "bg-red-650 text-white shadow" : "text-slate-600 hover:bg-slate-50"}`}
                            >
                              📅 Mensual
                            </button>
                            <button
                              onClick={() => setResumenSeguridadPeriodo("anual")}
                              className={`py-2 px-2.5 sm:px-4 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 ${resumenSeguridadPeriodo === "anual" ? "bg-red-650 text-white shadow" : "text-slate-600 hover:bg-slate-50"}`}
                            >
                              🏢 Anual
                            </button>
                          </div>

                          <div className="text-center bg-slate-50 py-2 border border-slate-150 rounded-lg text-slate-705 font-bold text-xs">
                            Período evaluado: <span className="text-red-700 uppercase font-black">{periodLabel}</span> (Referencia: Control de fecha {fechaGlobal})
                          </div>
                        </div>

                        {/* Bento Statistics Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex flex-col justify-between">
                            <div className="text-slate-500 font-bold text-[10px] uppercase">Actividades SSO</div>
                            <div className="text-2xl font-black text-slate-900 mt-2">{totalActs}</div>
                            <div className="text-[10px] text-slate-400 mt-1">Registradas en el período</div>
                          </div>
                          
                          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex flex-col justify-between">
                            <div className="text-slate-500 font-bold text-[10px] uppercase">Desvíos Evaluados</div>
                            <div className="text-2xl font-black text-slate-900 mt-2">{totalDes}</div>
                            <div className="text-[10px] text-slate-400 mt-1">{pendingDes} pendientes / {solvedDes} resueltos</div>
                          </div>

                          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex flex-col justify-between">
                            <div className="text-slate-500 font-bold text-[10px] uppercase">% Resolución</div>
                            <div className="text-2xl font-black text-green-650 mt-2">{pctResolved}%</div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
                              <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${pctResolved}%` }}></div>
                            </div>
                          </div>

                          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex flex-col justify-between">
                            <div className="text-slate-500 font-bold text-[10px] uppercase">Promedio Solución</div>
                            <div className="text-2xl font-black text-slate-900 mt-2">{avgDays} <span className="text-xs font-semibold text-slate-500">días</span></div>
                            <div className="text-[10px] text-slate-400 mt-1">Latencia promedio por desvío</div>
                          </div>
                        </div>

                        {/* Urgent Attention Sections */}
                        <div className="grid md:grid-cols-2 gap-6">
                          {/* Column 1: Pending issues with details */}
                          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4">
                            <div className="flex border-b pb-2 justify-between items-center">
                              <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5">
                                <AlertTriangle className="w-4 h-4 text-red-650" /> Pendientes de Resolución ({pendingDevsList.length})
                              </h3>
                              <span className="text-[10px] text-red-700 bg-red-50 font-black px-2 py-0.5 rounded-full">Atención</span>
                            </div>

                            <p className="text-[11px] text-slate-500 leading-normal">
                              Desvíos que se encuentran abiertos en este período. Requieren seguimiento activo para evitar sanciones o accidentes.
                            </p>

                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                              {pendingDevsList.length === 0 ? (
                                <div className="text-center py-8 text-xs text-slate-400 italic">
                                  No hay desvíos en estado pendiente en este período.
                                </div>
                              ) : (
                                pendingDevsList.map(d => {
                                  const daysPast = getDaysBetweenDates(d.fecha, fechaGlobal);
                                  const isOverdue = d.fechaLimite && (fechaGlobal > d.fechaLimite);
                                  const daysLate = isOverdue ? getDaysBetweenDates(d.fechaLimite, fechaGlobal) : 0;
                                  return (
                                    <div key={d.id} className="border border-slate-100 rounded-lg p-3 bg-slate-50/60 hover:bg-slate-50 transition space-y-2">
                                      <div className="flex justify-between items-center">
                                        <span className="font-bold font-mono text-[11px] text-slate-700">Nro. {d.numero}</span>
                                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${d.prioridad === "Crítico" ? "bg-red-100 text-red-800 animate-pulse" : d.prioridad === "Alto" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"}`}>
                                          {d.prioridad}
                                        </span>
                                      </div>
                                      <p className="text-xs font-semibold text-slate-800 line-clamp-2 leading-relaxed">{d.desc}</p>
                                      <div className="grid grid-cols-2 text-[10px] text-slate-500 border-t pt-2 gap-2">
                                        <div>
                                          <b>Área:</b> {d.area}
                                        </div>
                                        <div className="text-right">
                                          <b>Pendiente desde:</b> {d.fecha} ({daysPast} días)
                                        </div>
                                      </div>
                                      
                                      {/* Urgency Badge */}
                                      {isOverdue ? (
                                        <div className="text-[10px] text-red-600 font-bold flex items-center gap-1 bg-red-50 border border-red-200 p-1.5 rounded">
                                          <AlertTriangle className="w-3.5 h-3.5 animate-bounce text-red-605" /> VENCIDO por {daysLate} días (Límite: {d.fechaLimite})
                                        </div>
                                      ) : (
                                        <div className="text-[10px] text-emerald-700 font-bold bg-emerald-50 p-1 rounded text-right">
                                          Tiene tiempo hasta: {d.fechaLimite || "Inmediato"}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>

                          {/* Column 2: Prolonged Resolution (Solved late or high latency) */}
                          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4">
                            <div className="flex border-b pb-2 justify-between items-center">
                              <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-amber-600" /> Latencia de Resolución ({delayedDevsList.length})
                              </h3>
                              <span className="text-[10px] text-emerald-700 bg-emerald-50 font-black px-2 py-0.5 rounded-full">Historial</span>
                            </div>

                            <p className="text-[11px] text-slate-500 leading-normal">
                              Desvíos resueltos ordenados por tiempo de respuesta y retraso acumulado del límite planificado.
                            </p>

                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                              {delayedDevsList.length === 0 ? (
                                <div className="text-center py-8 text-xs text-slate-400 italic">
                                  No hay desvíos resueltos en este período.
                                </div>
                              ) : (
                                delayedDevsList.map(d => {
                                  return (
                                    <div key={d.id} className="border border-slate-100 rounded-lg p-3 bg-slate-50/60 hover:bg-slate-50 transition space-y-2">
                                      <div className="flex justify-between items-center">
                                        <span className="font-bold font-mono text-[11px] text-slate-700">Nro. {d.numero}</span>
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-green-150 text-green-800">
                                          ✓ Resuelto
                                        </span>
                                      </div>
                                      <p className="text-xs font-semibold text-slate-800 line-clamp-2 leading-relaxed">{d.desc}</p>
                                      
                                      <div className="text-[10px] text-slate-700 bg-slate-100 p-2 rounded leading-relaxed">
                                        <div><b>Responsable:</b> {d.resp}</div>
                                        <div><b>Solución:</b> {d.resolucion}</div>
                                      </div>

                                      <div className="grid grid-cols-2 text-[10px] text-slate-500 border-t pt-2 mt-2">
                                        <div>
                                          <b>Fecha Registro:</b> {d.fecha} <br/> <b>Fecha Solución:</b> {d.fechaResolucion}
                                        </div>
                                        <div className="text-right flex flex-col justify-end">
                                          <div className="font-black text-slate-800">Esfuerzo: {d.daysTaken} días</div>
                                          {d.daysLate > 0 && (
                                            <span className="text-red-600 font-extrabold text-[9px]">⚠️ {d.daysLate} d. de retraso</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Registered Activities List of this Period */}
                        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4">
                          <h3 className="font-extrabold text-sm text-slate-800 border-b pb-2 flex items-center gap-1.5">
                            <FileText className="w-4 h-4 text-slate-600" /> Bitácora de Actividades del Departamento SSO ({totalActs})
                          </h3>
                          <p className="text-[11px] text-slate-500 leading-normal">
                            Este listado resume todo lo completado por el equipo de Seguridad durante el período evaluado y sirve de aval directo para las gerencias.
                          </p>

                          <div className="overflow-x-auto">
                            {resumenActs.length === 0 ? (
                              <div className="text-center py-12 text-xs text-slate-400 italic">
                                No se registran actividades para este departamento en el rango de fechas seleccionado.
                              </div>
                            ) : (
                              <table className="w-full text-xs text-left border-collapse border border-slate-200">
                                <thead>
                                  <tr className="bg-slate-50 text-[10px] uppercase font-black tracking-wider text-slate-650 border-b border-slate-200">
                                    <th className="p-3 w-[15%]">Fecha / Hora</th>
                                    <th className="p-3 w-[20%]">Sector / Área</th>
                                    <th className="p-3">Gestión / Actividad Realizada</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                  {resumenActs.map(act => (
                                    <tr key={act.id} className="hover:bg-slate-50 transition">
                                      <td className="p-3 font-semibold font-mono text-slate-800 whitespace-nowrap">
                                        {act.fecha} <span className="text-slate-400 text-[10px] block font-normal">{act.hora}</span>
                                      </td>
                                      <td className="p-3 font-bold text-slate-700">{act.area}</td>
                                      <td className="p-3 text-slate-800 font-medium whitespace-pre-wrap leading-relaxed">{act.actividad}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {seguridadPage === "ambulancia" && (
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-6 animate-fade-in">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-4 border border-red-100 bg-red-50/10 rounded-2xl gap-4">
                        <div>
                          <h2 className="text-xl font-bold text-slate-850 flex items-center gap-2">
                            <span className="text-xl leading-none">🚑</span> Historial de Controles de Ambulancia
                          </h2>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Listado y control histórico de planillas e inspecciones periódicas de vehículos de emergencia (REG-SSO-017).
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setAmbulanciaFecha(new Date().toISOString().slice(0, 10));
                            setAmbulanciaTurno("Mañana");
                            setAmbulanciaVehiculo("Ambulancia");
                            setAmbulanciaChapa("AAUD 717");
                            setAmbulanciaHabilitacionAlDia("SI");
                            setAmbulanciaFechaVencimientoHabilitacion("2026-12-31");
                            setAmbulanciaKilometraje("");
                            setAmbulanciaCombustible("FULL");
                            setAmbulanciaLuces({
                              baja: false,
                              alta: false,
                              buscahuella: false,
                              stop: false,
                              cabinaFrontal: false,
                              cabinaPosterior: false,
                              barraFrontal: false,
                              barraPosterior: false,
                              sirenaVolumen: false,
                              sirenaSonido: false
                            });
                            setAmbulanciaAire({
                              frontal: false,
                              cabinaPosterior: false,
                              extractor: false
                            });
                            setAmbulanciaRadio("");
                            setAmbulanciaNeumaticos("");
                            setAmbulanciaBateria("");
                            setAmbulanciaObservaciones("");
                            setAmbulanciaDetallesObservados("");
                            setAmbulanciaResponsable(usuarioActivo?.nombre || "");
                            setShowAmbulanciaModal(true);
                          }}
                          className="py-2.5 px-4 bg-red-650 hover:bg-red-750 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
                        >
                          <Plus className="w-4 h-4" /> Registrar Nuevo Control
                        </button>
                      </div>

                      {/* Filter Toolset */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                        <div>
                          <label className="block text-slate-500 font-extrabold mb-1.5 uppercase tracking-wider text-[10px]">Buscar por Responsable</label>
                          <input
                            type="text"
                            placeholder="Nombre del evaluador..."
                            value={filtroAmbulanciaResp}
                            onChange={e => setFiltroAmbulanciaResp(e.target.value)}
                            className="w-full border border-slate-200 p-2 rounded bg-white text-xs outline-none focus:border-red-500"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-500 font-extrabold mb-1.5 uppercase tracking-wider text-[10px]">Vehículo / Chapa</label>
                          <input
                            type="text"
                            placeholder="Chapa o Nombre de móvil..."
                            value={filtroAmbulanciaVehiculo}
                            onChange={e => setFiltroAmbulanciaVehiculo(e.target.value)}
                            className="w-full border border-slate-200 p-2 rounded bg-white text-xs outline-none focus:border-red-500"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-500 font-extrabold mb-1.5 uppercase tracking-wider text-[10px]">Habilitación Vehicular</label>
                          <select
                            value={filtroAmbulanciaHabilitacion}
                            onChange={e => setFiltroAmbulanciaHabilitacion(e.target.value)}
                            className="w-full border border-slate-200 p-2 rounded bg-white text-xs outline-none focus:border-red-500 cursor-pointer"
                          >
                            <option value="TODOS">Todos los estados</option>
                            <option value="SI">Habilitación al Día</option>
                            <option value="NO">Habilitación Vencida / No al Día</option>
                          </select>
                        </div>
                      </div>

                      {/* Records List Container */}
                      <div className="space-y-4">
                        {filteredAmbulanciaChecklists.length === 0 ? (
                          <div className="border border-dashed border-slate-350 rounded-xl py-12 text-center text-slate-400 font-medium">
                            No se encontraron planillas de control de ambulancia registradas con los criterios de búsqueda activos.
                          </div>
                        ) : (
                          <div className="grid gap-4">
                            {filteredAmbulanciaChecklists.map((ins: any) => (
                              <div key={ins.id} className="border border-slate-200 hover:border-red-400 rounded-xl p-4 transition bg-slate-50/20 flex flex-col md:flex-row gap-4 justify-between items-start text-xs">
                                <div className="space-y-2 flex-1 w-full border-l-4 border-red-600 pl-3">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] uppercase font-bold bg-red-600 text-white px-2.5 py-0.5 rounded-full shadow-sm">
                                      {ins.fecha}
                                    </span>
                                    {ins.localOnly && (
                                      <span className="text-[10px] uppercase font-black bg-amber-500 text-white px-2.5 py-0.5 rounded-full shadow-sm animate-pulse">
                                        ⚠️ LOCAL SIN GUARDAR
                                      </span>
                                    )}
                                    <span className="text-slate-500 text-xs">Responsable: <b>{ins.tecnico || ins.responsable || "N/A"}</b></span>
                                    <span className="text-slate-400 text-xs">| Turno: <b>{ins.turno || "N/A"}</b></span>
                                  </div>
                                  
                                  {ins.tipo === "ambulancia" ? (
                                    <>
                                      <p className="text-sm font-bold text-slate-800">
                                        Vehículo: <span className="text-red-700 font-extrabold">{ins.vehiculo || "Ambulancia"}</span> | Chapa: <span className="text-slate-650 font-bold">{ins.chapa || "AAUD 717"}</span>
                                      </p>

                                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-semibold mt-1">
                                        <span className="bg-white text-slate-700 p-2 rounded border border-slate-200 flex flex-col justify-center">
                                          <span className="text-[9px] uppercase text-slate-400 font-bold">Kilometraje</span>
                                          <span className="text-slate-900 font-bold">{ins.kilometraje || "0"} km</span>
                                        </span>
                                        <span className={`p-2 rounded border flex flex-col justify-center ${ins.habilitacionAlDia === "SI" ? "bg-green-50/30 text-green-700 border-green-200" : "bg-red-50/30 text-red-700 border-red-200"}`}>
                                          <span className="text-[9px] uppercase text-slate-400 font-bold">Habilitación</span>
                                          <span className="font-bold">{ins.habilitacionAlDia || "SI"}</span>
                                        </span>
                                        <span className="bg-white text-slate-700 p-2 rounded border border-slate-200 flex flex-col justify-center">
                                          <span className="text-[9px] uppercase text-slate-400 font-bold">Combustible</span>
                                          <span className="text-slate-900 font-bold">{ins.combustible || "N/A"}</span>
                                        </span>
                                        <span className="bg-white text-slate-700 p-2 rounded border border-slate-200 flex flex-col justify-center">
                                          <span className="text-[9px] uppercase text-slate-400 font-bold">Batería</span>
                                          <span className="text-slate-900 font-bold">{ins.bateria || "N/A"}</span>
                                        </span>
                                        <span className="bg-white text-slate-700 p-2 rounded border border-slate-200 flex flex-col justify-center">
                                          <span className="text-[9px] uppercase text-slate-400 font-bold">Veces Vence</span>
                                          <span className="text-slate-900 font-bold">{ins.fechaVencimientoHabilitacion?.slice(0, 10) || "N/A"}</span>
                                        </span>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <p className="text-sm font-bold text-slate-800">
                                        Inspección General / Checklist de Seguridad ({ins.tipoInspeccion === "externo" ? "Trabajo Externo" : "Producción"})
                                      </p>
                                      <div className="flex flex-wrap items-center gap-3 text-slate-500 mt-1">
                                        <span className="bg-red-50 text-red-655 px-2 py-1 rounded-md border border-red-100 font-bold text-[10px] uppercase">
                                          Sector: {ins.sector}
                                        </span>
                                        <span>• {Object.keys(ins.respuestas || {}).length} preguntas evaluadas</span>
                                      </div>
                                    </>
                                  )}

                                  {(ins.observaciones || ins.observacionesDia) && (
                                    <p className="text-xs text-slate-650 italic bg-white border border-slate-100 p-2 rounded mt-2">
                                      &ldquo;{ins.observaciones || ins.observacionesDia}&rdquo;
                                    </p>
                                  )}
                                </div>

                                <div className="flex md:flex-col gap-2 w-full md:w-36 flex-shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedChecklistForView(ins);
                                      if (ins.tipo === "ambulancia") {
                                        setShowViewAmbulanciaModal(true);
                                      } else {
                                        setShowViewChecklistModal(true);
                                      }
                                    }}
                                    className="flex-1 py-1.5 px-3 bg-red-650 text-white hover:bg-red-700 rounded-lg text-xs font-bold border border-red-650 text-center transition shadow-sm"
                                  >
                                    👁️ Ver Registro
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (ins.tipo === "ambulancia") {
                                        handleImprimirAmbulancia(ins);
                                      } else {
                                        handleImprimirChecklist(ins);
                                      }
                                    }}
                                    className="flex-1 py-1.5 px-3 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-center border transition text-slate-700"
                                  >
                                    🖨️ Imprimir
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteChecklist(ins.id)}
                                    className="flex-1 py-1.5 px-3 bg-red-50 hover:bg-red-200 text-red-650 rounded-lg text-xs font-bold text-center transition"
                                  >
                                    🗑️ Eliminar
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {seguridadPage === "checklist_mensual" && (() => {
                    const filteredCmItems = checklistMensual.filter(item => {
                      if (!item.fecha) return false;
                      return item.fecha.startsWith(checklistMensualMonthFilter);
                    }).sort((a,b) => a.fecha.localeCompare(b.fecha));

                    const totalCm = filteredCmItems.length;
                    const realizadosCm = filteredCmItems.filter(x => x.verificado).length;
                    const pendientesCm = totalCm - realizadosCm;
                    const porcentajeCm = totalCm > 0 ? Math.round((realizadosCm / totalCm) * 100) : 0;

                    const allCmAreasInMonth = Array.from(new Set(filteredCmItems.map(x => x.area))).sort();

                    const [yrStr, moStr] = checklistMensualMonthFilter.split("-");
                    const yr = parseInt(yrStr) || 2026;
                    const mo = parseInt(moStr) || 7;
                    const daysInMo = new Date(yr, mo, 0).getDate();
                    const daysArray = Array.from({ length: daysInMo }, (_, i) => i + 1);

                    // Group by responsible
                    const responsiblesSummary = Array.from(new Set(filteredCmItems.map(x => x.responsable))).map(resp => {
                      const itemsOfResp = filteredCmItems.filter(x => x.responsable === resp);
                      const totalOfResp = itemsOfResp.length;
                      const doneOfResp = itemsOfResp.filter(x => x.verificado).length;
                      return {
                        nombre: resp,
                        total: totalOfResp,
                        realizados: doneOfResp,
                        porcentaje: totalOfResp > 0 ? Math.round((doneOfResp / totalOfResp) * 100) : 0,
                        areas: itemsOfResp.map(x => x.area)
                      };
                    });

                    return (
                      <div className="space-y-6">
                        {/* Header Panel */}
                        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                              <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                                <ClipboardCheck className="w-6 h-6 text-red-600" /> Planificación y Checklist Mensual SSO
                              </h2>
                              <p className="text-slate-500 text-xs mt-1">
                                Monitoree y verifique las actividades planificadas de Seguridad y Salud Ocupacional (SSO).
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                              {/* Month picker */}
                              <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-lg text-sm border border-slate-200">
                                <Calendar className="w-4 h-4 text-slate-500" />
                                <span className="font-bold text-slate-655 text-xs uppercase">Mes:</span>
                                <input
                                  type="month"
                                  value={checklistMensualMonthFilter}
                                  onChange={e => setChecklistMensualMonthFilter(e.target.value)}
                                  className="bg-transparent font-extrabold text-red-700 outline-none cursor-pointer text-xs"
                                />
                              </div>

                              <button
                                onClick={() => {
                                  setChecklistMensualEditItem(null);
                                  setNewCmFecha(`${checklistMensualMonthFilter}-01`);
                                  setNewCmResponsable("Lic. Arnold Martínez");
                                  setNewCmArea("");
                                  setShowChecklistMensualFormModal(true);
                                }}
                                className="py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow"
                              >
                                <Plus className="w-4 h-4" /> Nueva Actividad
                              </button>

                              <button
                                onClick={handleResetChecklistMensual}
                                className="py-2 px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow"
                                title="Restablecer plantilla para Julio 2026"
                              >
                                <RefreshCw className="w-4 h-4" /> Cargar Estándar Julio 2026
                              </button>

                              <button
                                onClick={() => imprimirPlanificacionMensual(checklistMensualMonthFilter)}
                                className="py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow"
                              >
                                <Printer className="w-4 h-4" /> Imprimir Planificación
                              </button>
                            </div>
                          </div>

                          {/* Progress summary card */}
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100 text-xs">
                            <div className="bg-slate-50 p-3 rounded-lg border">
                              <span className="text-slate-500 font-bold block uppercase text-[9px]">Total Planificado</span>
                              <span className="text-2xl font-black text-slate-800">{totalCm}</span>
                              <span className="text-slate-400 block mt-0.5">actividades en el mes</span>
                            </div>
                            <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100">
                              <span className="text-emerald-600 font-bold block uppercase text-[9px]">Realizados</span>
                              <span className="text-2xl font-black text-emerald-700">{realizadosCm}</span>
                              <span className="text-emerald-500 block mt-0.5">verificados con éxito</span>
                            </div>
                            <div className="bg-rose-50/50 p-3 rounded-lg border border-rose-100">
                              <span className="text-rose-600 font-bold block uppercase text-[9px]">Pendientes</span>
                              <span className="text-2xl font-black text-rose-700">{pendientesCm}</span>
                              <span className="text-rose-500 block mt-0.5">restantes o retrasados</span>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-lg border flex flex-col justify-between">
                              <div>
                                <span className="text-slate-500 font-bold block uppercase text-[9px]">Porcentaje de Cumplimiento</span>
                                <span className="text-2xl font-black text-slate-800">{porcentajeCm}%</span>
                              </div>
                              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-1">
                                <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${porcentajeCm}%` }} />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* View Tabs */}
                        <div className="flex border-b border-slate-200 gap-4 overflow-x-auto scrollbar-none">
                          <button
                            onClick={() => setChecklistMensualViewTab("excel")}
                            className={`pb-2.5 px-2 font-bold text-sm transition-all border-b-2 whitespace-nowrap ${checklistMensualViewTab === "excel" ? "border-red-600 text-red-600" : "border-transparent text-slate-500 hover:text-slate-800"}`}
                          >
                            📊 Vista Planificación (Estilo Excel)
                          </button>
                          <button
                            onClick={() => setChecklistMensualViewTab("pdf")}
                            className={`pb-2.5 px-2 font-bold text-sm transition-all border-b-2 whitespace-nowrap ${checklistMensualViewTab === "pdf" ? "border-red-600 text-red-600" : "border-transparent text-slate-500 hover:text-slate-800"}`}
                          >
                            📋 Vista de Lista y Verificación (Estilo PDF)
                          </button>
                          <button
                            onClick={() => setChecklistMensualViewTab("bioseguridad")}
                            className={`pb-2.5 px-2 font-bold text-sm transition-all border-b-2 whitespace-nowrap ${checklistMensualViewTab === "bioseguridad" ? "border-red-600 text-red-600" : "border-transparent text-slate-500 hover:text-slate-800"}`}
                          >
                            🛡️ Verificación de Bioseguridad (FOR-802-04)
                          </button>
                        </div>

                        {/* Excel Interactive Grid View */}
                        {checklistMensualViewTab === "excel" && (
                          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4">
                            <div className="flex justify-between items-center">
                              <div>
                                <h3 className="font-bold text-slate-800 text-base">Planificación de Actividades de SSO Frigochaco</h3>
                                <p className="text-xs text-slate-500 mt-0.5">Pase el cursor por las celdas planificadas para ver los detalles. Haga clic sobre ellas para tildar/destildar como verificado.</p>
                              </div>
                              <div className="flex gap-4 text-xs font-bold">
                                <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-amber-100 border border-amber-300 rounded block"></span> A Realizar (Programado)</span>
                                <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-rose-100 border border-rose-300 rounded block"></span> Pendiente (Atrasado)</span>
                                <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-emerald-100 border border-emerald-300 rounded block"></span> Realizado (Completado)</span>
                              </div>
                            </div>

                            {allCmAreasInMonth.length === 0 ? (
                              <div className="py-12 border border-dashed text-center rounded-xl text-slate-400 font-medium text-xs space-y-3">
                                <p>No hay checklists planificados para este período.</p>
                                <button onClick={handleResetChecklistMensual} className="py-2 px-4 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-lg transition shadow">
                                  Cargar plan mensual sugerido para Julio 2026
                                </button>
                              </div>
                            ) : (
                              <div className="overflow-x-auto border rounded-xl">
                                <table className="w-full border-collapse text-left bg-white text-xs">
                                  <thead>
                                    <tr>
                                      <th className="border p-2.5 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10 shadow-[2px_0_5px_rgba(0,0,0,0.05)] min-w-[160px]">
                                        Área SSO / Sector
                                      </th>
                                      {daysArray.map(d => {
                                        const dateObj = new Date(yr, mo - 1, d);
                                        const weekdayLetter = ["D", "L", "M", "M", "J", "V", "S"][dateObj.getDay()];
                                        const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
                                        return (
                                          <th 
                                            key={d} 
                                            className={`border p-1.5 text-center text-[10px] min-w-[42px] font-bold ${isWeekend ? "bg-slate-100 text-slate-400" : "bg-slate-50 text-slate-700"}`}
                                          >
                                            <div className="text-[9px] uppercase font-medium">{weekdayLetter}</div>
                                            <div className="text-xs">{d}</div>
                                          </th>
                                        );
                                      })}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {allCmAreasInMonth.map(area => {
                                      return (
                                        <tr key={area} className="hover:bg-slate-50/50">
                                          <td className="border p-2.5 font-black text-slate-800 bg-white sticky left-0 z-10 shadow-[2px_0_5px_rgba(0,0,0,0.05)] text-xs truncate max-w-[180px]">
                                            {area}
                                          </td>
                                          {daysArray.map(d => {
                                            const currentCellDateStr = `${yr}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
                                            const cellItem = filteredCmItems.find(x => x.area === area && x.fecha === currentCellDateStr);
                                            
                                            if (cellItem) {
                                              if (cellItem.verificado) {
                                                return (
                                                  <td 
                                                    key={d} 
                                                    onClick={() => handleToggleVerificado(cellItem)}
                                                    className="border p-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-850 font-extrabold text-[9px] text-center rounded transition shadow-sm relative group cursor-pointer"
                                                  >
                                                    Realizado
                                                    <div className="absolute hidden group-hover:block bg-slate-800 text-white p-2.5 rounded-lg text-[10px] -top-24 left-1/2 -translate-x-1/2 z-50 shadow-xl min-w-[180px] pointer-events-none text-left">
                                                      <p className="font-extrabold text-red-400 text-[11px] mb-1">{cellItem.area}</p>
                                                      <p className="font-semibold">Responsable: {cellItem.responsable}</p>
                                                      <p className="font-semibold text-emerald-400">✓ Verificado</p>
                                                      <p className="text-[9px] text-slate-300">Por: {cellItem.verificadoPor}</p>
                                                      <p className="text-[9px] text-slate-300">Fecha: {cellItem.fechaVerificacion}</p>
                                                    </div>
                                                  </td>
                                                );
                                              } else {
                                                const isPastDue = currentCellDateStr < new Date().toISOString().slice(0, 10);
                                                if (isPastDue) {
                                                  return (
                                                    <td 
                                                      key={d} 
                                                      onClick={() => handleToggleVerificado(cellItem)}
                                                      className="border p-1 bg-rose-100 hover:bg-rose-200 text-rose-850 font-extrabold text-[9px] text-center rounded transition shadow-sm relative group cursor-pointer"
                                                    >
                                                      Pendiente
                                                      <div className="absolute hidden group-hover:block bg-slate-800 text-white p-2.5 rounded-lg text-[10px] -top-20 left-1/2 -translate-x-1/2 z-50 shadow-xl min-w-[180px] pointer-events-none text-left">
                                                        <p className="font-extrabold text-red-400 text-[11px] mb-1">{cellItem.area}</p>
                                                        <p className="font-semibold">Responsable: {cellItem.responsable}</p>
                                                        <p className="font-bold text-rose-400">❌ ATRASADO</p>
                                                        <p className="text-[9px] text-slate-300">Fecha límite: {cellItem.fecha}</p>
                                                      </div>
                                                    </td>
                                                  );
                                                } else {
                                                  return (
                                                    <td 
                                                      key={d} 
                                                      onClick={() => handleToggleVerificado(cellItem)}
                                                      className="border p-1 bg-amber-100 hover:bg-amber-200 text-amber-850 font-extrabold text-[9px] text-center rounded transition shadow-sm relative group cursor-pointer"
                                                    >
                                                      A Realizar
                                                      <div className="absolute hidden group-hover:block bg-slate-800 text-white p-2.5 rounded-lg text-[10px] -top-20 left-1/2 -translate-x-1/2 z-50 shadow-xl min-w-[180px] pointer-events-none text-left">
                                                        <p className="font-extrabold text-red-400 text-[11px] mb-1">{cellItem.area}</p>
                                                        <p className="font-semibold">Responsable: {cellItem.responsable}</p>
                                                        <p className="font-bold text-amber-400">🕒 Programado</p>
                                                        <p className="text-[9px] text-slate-300">Fecha planificada: {cellItem.fecha}</p>
                                                      </div>
                                                    </td>
                                                  );
                                                }
                                              }
                                            } else {
                                              return (
                                                <td 
                                                  key={d} 
                                                  onClick={() => {
                                                    setNewCmFecha(currentCellDateStr);
                                                    setNewCmArea(area);
                                                    setNewCmResponsable("Lic. Arnold Martínez");
                                                    setChecklistMensualEditItem(null);
                                                    setShowChecklistMensualFormModal(true);
                                                  }}
                                                  className="border p-1 bg-white hover:bg-red-50/50 transition text-center cursor-pointer text-slate-300 text-xs font-bold"
                                                  title="Haga clic para planificar checklist en este día"
                                                >
                                                  <span className="opacity-0 hover:opacity-100 text-red-600">+</span>
                                                </td>
                                              );
                                            }
                                          })}
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        )}

                        {/* List / PDF View */}
                        {checklistMensualViewTab === "pdf" && (
                          <div className="space-y-6">
                            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4">
                              <h3 className="font-bold text-slate-800 text-base flex items-center justify-between">
                                <span>PLAN MENSUAL DE CHECK LIST SSO - {checklistMensualMonthFilter}</span>
                                <button
                                  onClick={() => imprimirPlanificacionMensual(checklistMensualMonthFilter)}
                                  className="py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow"
                                >
                                  <Printer className="w-3.5 h-3.5" /> Imprimir Planificación
                                </button>
                              </h3>

                              <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left text-xs bg-white">
                                  <thead>
                                    <tr className="bg-slate-50 text-slate-700 font-bold border-b">
                                      <th className="p-3">Fecha de Planificación</th>
                                      <th className="p-3">Responsable SSO</th>
                                      <th className="p-3">Área / Sector</th>
                                      <th className="p-3">Estado / Verificado</th>
                                      <th className="p-3">Verificado Por / Fecha</th>
                                      <th className="p-3 text-right">Acciones</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {filteredCmItems.length === 0 ? (
                                      <tr>
                                        <td colSpan={6} className="p-8 text-center text-slate-400 font-medium">
                                          No hay checklists planificados para este período.
                                        </td>
                                      </tr>
                                    ) : (
                                      filteredCmItems.map(item => (
                                        <tr key={item.id} className="border-b hover:bg-slate-50/40 text-xs">
                                          <td className="p-3 font-semibold text-slate-700">{item.fecha}</td>
                                          <td className="p-3 font-bold">{item.responsable}</td>
                                          <td className="p-3 font-extrabold text-red-700">{item.area}</td>
                                          <td className="p-3">
                                            <button
                                              onClick={() => handleToggleVerificado(item)}
                                              className={`py-1 px-3 rounded-full font-black text-[10px] uppercase shadow-sm transition flex items-center gap-1 ${item.verificado ? "bg-emerald-100 text-emerald-800 border border-emerald-200" : "bg-rose-100 text-rose-800 border border-rose-200"}`}
                                            >
                                              <span className="text-xs">{item.verificado ? "✓" : "✗"}</span>
                                              {item.verificado ? "Realizado" : "Pendiente"}
                                            </button>
                                          </td>
                                          <td className="p-3 text-slate-500">
                                            {item.verificado ? (
                                              <div>
                                                <p className="font-bold text-slate-700">{item.verificadoPor}</p>
                                                <p className="text-[10px] text-slate-400">{item.fechaVerificacion}</p>
                                              </div>
                                            ) : (
                                              <span className="text-slate-400 italic">No verificado aún</span>
                                            )}
                                          </td>
                                          <td className="p-3 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                              <button
                                                onClick={() => {
                                                  setChecklistMensualEditItem(item);
                                                  setNewCmFecha(item.fecha);
                                                  setNewCmResponsable(item.responsable);
                                                  setNewCmArea(item.area);
                                                  setShowChecklistMensualFormModal(true);
                                                }}
                                                className="p-1 hover:bg-slate-100 text-slate-600 rounded"
                                                title="Editar"
                                              >
                                                <Edit className="w-3.5 h-3.5" />
                                              </button>
                                              <button
                                                onClick={() => handleDeleteChecklistMensualItem(item.id)}
                                                className="p-1 hover:bg-rose-100 text-rose-600 rounded"
                                                title="Eliminar"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      ))
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </div>

                            {/* Responsibles Progress Details Panel */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                                <h4 className="font-bold text-slate-800 text-sm mb-4 border-b pb-2 flex items-center gap-2">
                                  👥 Resumen de Tareas por Responsable
                                </h4>
                                <div className="space-y-4">
                                  {responsiblesSummary.length === 0 ? (
                                    <p className="text-slate-400 text-xs italic">No hay responsables asignados este mes.</p>
                                  ) : (
                                    responsiblesSummary.map(resp => (
                                      <div key={resp.nombre} className="border-b last:border-b-0 pb-3 last:pb-0 space-y-2">
                                        <div className="flex justify-between items-center text-xs">
                                          <span className="font-extrabold text-slate-700">{resp.nombre}</span>
                                          <span className="font-black text-red-700">{resp.realizados} / {resp.total} ({resp.porcentaje}%)</span>
                                        </div>
                                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                          <div className="bg-red-600 h-full transition-all duration-300" style={{ width: `${resp.porcentaje}%` }} />
                                        </div>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                          {resp.areas.map((a, i) => (
                                            <span key={i} className="text-[9px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded border">
                                              {a}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>

                              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-3">
                                <h4 className="font-bold text-slate-800 text-sm border-b pb-2 flex items-center gap-2">
                                  ℹ️ Información del Plan Mensual SSO
                                </h4>
                                <p className="text-xs text-slate-650 leading-relaxed">
                                  Este módulo unifica el calendario físico y digital para los profesionales de seguridad y salud ocupacional de <b>Frigochaco</b>. 
                                </p>
                                <ul className="text-xs text-slate-500 space-y-1.5 list-disc pl-4">
                                  <li>Los checklist están organizados por fechas límite según el plan de trabajo mensual.</li>
                                  <li>La verificación puede marcarse de manera instantánea haciendo clic sobre la celda correspondiente o el estado en la lista.</li>
                                  <li>La firma y registro de verificación se asocia automáticamente al usuario activo logueado en la plataforma.</li>
                                </ul>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Bioseguridad List View */}
                        {checklistMensualViewTab === "bioseguridad" && (
                          <div className="space-y-6">
                            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div>
                                  <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                                    🛡️ Verificación de Bioseguridad (FOR-802-04)
                                  </h3>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    Gestión y llenado rápido de verificación de bioseguridad para el sector de laboratorio.
                                  </p>
                                </div>
                                <button
                                  onClick={() => {
                                    setBioseguridadEditItem(null);
                                    setBioFecha(new Date().toISOString().slice(0, 10));
                                    setBioResponsable(usuarioActivo?.nombre || "");
                                    setBioObservaciones("");
                                    // Initialize responses with "CUMPLE" as default
                                    const initialRespuestas: { [key: string]: "CUMPLE" | "NO_CUMPLE" } = {};
                                    BIOSEGURIDAD_SECTIONS.forEach(sec => {
                                      sec.items.forEach(it => {
                                        initialRespuestas[it.id] = "CUMPLE";
                                      });
                                    });
                                    setBioRespuestas(initialRespuestas);
                                    setShowBioseguridadModal(true);
                                  }}
                                  className="w-full sm:w-auto py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm shadow-red-200"
                                >
                                  <Plus className="w-4 h-4" /> Nueva Verificación
                                </button>
                              </div>

                              {/* Responsive list of completed verifications */}
                              {bioseguridadList.length === 0 ? (
                                <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl space-y-3 bg-slate-50">
                                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                                    <FileText className="w-6 h-6" />
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-sm text-slate-750">No hay verificaciones registradas</h4>
                                    <p className="text-xs text-slate-500 mt-1">Haga clic en "Nueva Verificación" para completar el formulario.</p>
                                  </div>
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {bioseguridadList.map((item) => {
                                    const totalItems = Object.keys(item.respuestas || {}).length;
                                    const cumpleCount = Object.values(item.respuestas || {}).filter(v => v === "CUMPLE").length;
                                    const noCumpleCount = totalItems - cumpleCount;

                                    return (
                                      <div key={item.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5 hover:shadow-md transition flex flex-col justify-between space-y-4">
                                        <div className="space-y-2">
                                          <div className="flex justify-between items-start">
                                            <div className="space-y-1">
                                              <span className="text-[10px] uppercase font-black tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                                                CÓDIGO: FOR-802-04
                                              </span>
                                              <h4 className="font-black text-slate-800 text-sm mt-1">
                                                Verificación de Bioseguridad
                                              </h4>
                                            </div>
                                            {item.localOnly && (
                                              <span className="text-[9px] bg-amber-500 text-white font-extrabold px-1.5 py-0.5 rounded border">
                                                Local / Sin Sincronizar
                                              </span>
                                            )}
                                          </div>

                                          <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-150">
                                            <div className="flex items-center gap-1.5 text-slate-600">
                                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                              <span>{item.fecha.split("-").reverse().join("/")}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-slate-600 truncate">
                                              <User className="w-3.5 h-3.5 text-slate-400" />
                                              <span className="truncate">{item.responsable}</span>
                                            </div>
                                          </div>

                                          <div className="flex items-center gap-3 pt-2 text-xs">
                                            <span className="flex items-center gap-1 text-emerald-600 font-extrabold bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">
                                              <CheckCircle className="w-3.5 h-3.5" /> {cumpleCount} Cumple
                                            </span>
                                            {noCumpleCount > 0 && (
                                              <span className="flex items-center gap-1 text-rose-600 font-extrabold bg-rose-50 px-2 py-1 rounded-md border border-rose-100">
                                                <XCircle className="w-3.5 h-3.5" /> {noCumpleCount} No Cumple
                                              </span>
                                            )}
                                          </div>

                                          {item.observaciones && (
                                            <div className="bg-white p-2.5 rounded-lg border border-slate-150 text-xs text-slate-600 mt-2">
                                              <span className="font-bold text-slate-700 block text-[10px] uppercase tracking-wider mb-0.5">Observaciones:</span>
                                              <p className="line-clamp-2 italic">"{item.observaciones}"</p>
                                            </div>
                                          )}
                                        </div>

                                        <div className="flex gap-2 pt-3 border-t border-slate-150 text-xs">
                                          <button
                                            onClick={() => {
                                              setIsPreviewMode(true);
                                              setPrintDesvioTarget(null);
                                              setPrintFichaTarget(null);
                                              setPrintResumenType(null);
                                              setPrintPlanificacionMonth(null);
                                              setPrintBioseguridadTarget(item);
                                              setTimeout(() => {
                                                try {
                                                  window.print();
                                                } catch (pe) {
                                                  console.error(pe);
                                                }
                                              }, 450);
                                            }}
                                            className="flex-1 py-2 bg-white hover:bg-slate-100 border text-slate-700 font-bold rounded-lg transition flex items-center justify-center gap-1"
                                          >
                                            <Printer className="w-3.5 h-3.5 text-slate-500" /> Imprimir
                                          </button>
                                          <button
                                            onClick={() => {
                                              setBioseguridadEditItem(item);
                                              setBioFecha(item.fecha);
                                              setBioResponsable(item.responsable);
                                              setBioObservaciones(item.observaciones || "");
                                              setBioRespuestas(item.respuestas || {});
                                              setShowBioseguridadModal(true);
                                            }}
                                            className="p-2 bg-white hover:bg-slate-100 border text-slate-600 font-bold rounded-lg transition"
                                            title="Editar"
                                          >
                                            <Edit className="w-4 h-4" />
                                          </button>
                                          <button
                                            onClick={() => handleDeleteBioseguridad(item.id)}
                                            className="p-2 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-rose-600 font-bold rounded-lg transition"
                                            title="Eliminar"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {seguridadPage === "config" && (
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-6">
                      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Settings className="w-5 h-5 text-red-600" /> Configuración General y Datos</h2>
                      
                      {/* COPIA DE SEGURIDAD (RESPALDOS) */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <h4 className="font-bold text-sm mb-1 text-slate-700 flex items-center gap-2">
                          <Download className="w-4 h-4 text-red-600" /> Copia de Seguridad (Respaldos)
                        </h4>
                        <p className="text-xs text-slate-500 mb-4">
                          Descargue un archivo de respaldo con todos los desvíos, actividades, registros y fichas de salud ocupacional para guardarlo de forma centralizada. Posteriormente, podrá importar dicho archivo para restaurar la información al estado exacto guardado.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                          <button 
                            onClick={descargarCopiaSeguridad} 
                            className="py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition shadow flex items-center justify-center gap-1.5"
                          >
                            <Download className="w-4 h-4" /> DESCARGAR COPIA DE SEGURIDAD
                          </button>
                          
                          <label className="relative overflow-hidden py-2 px-4 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs rounded-lg cursor-pointer transition shadow flex items-center justify-center gap-1.5 text-center">
                            <Upload className="w-4 h-4" /> IMPORTAR RESPALDO (.JSON)
                            <input 
                              type="file" 
                              accept=".json" 
                              onChange={importarCopiaSeguridad} 
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <h4 className="font-bold text-sm mb-2 text-slate-700 flex items-center gap-2">
                          <Trash2 className="w-4 h-4 text-red-600" /> Mantenimiento de Datos locales
                        </h4>
                        <p className="text-xs text-slate-500 mb-4">Puede reiniciar la base de datos de actividades y desvíos de seguridad del servidor a un estado en blanco para iniciar un nuevo año fiscal.</p>
                        <button onClick={resetBaseDatos} className="py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition shadow">
                          RESETEAR BASE DE DATOS LOCAL
                        </button>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <h4 className="font-bold text-sm mb-2 text-slate-700 flex items-center gap-2">
                          <span className="text-base leading-none">🚑</span> Restaurar Actividades Diarias (Prellenar)
                        </h4>
                        <p className="text-xs text-slate-500 mb-4">
                          ¿Se borraron o no figuran sus actividades de SSO en el panel? Use este botón para precargar un conjunto completo de actividades laborales diarias altamente detalladas y profesionales correspondientes a la jornada de hoy y de ayer. No correrá riesgo de perder su formato.
                        </p>
                        <button 
                          onClick={restaurarActividadesEstandar} 
                          className="py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition shadow flex items-center gap-1.5"
                        >
                          ⚙️ RESTAURAR 11 ACTIVIDADES ESTÁNDARES DE LA PLANTA
                        </button>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <h4 className="font-bold text-sm mb-2 text-slate-700 flex items-center gap-2">
                          <RefreshCw className="w-4 h-4 text-emerald-600" /> Actualizar Listas de Colaboradores
                        </h4>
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
                      <DebouncedInput
                        value={saludBuscarQuery}
                        onDebounce={setSaludBuscarQuery}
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
                              <DebouncedInput placeholder="120/80" value={saludPA} onDebounce={setSaludPA} className="w-full border bg-white p-2 rounded-lg" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-1">F.C (lpm)</label>
                              <DebouncedInput placeholder="72" value={saludFC} onDebounce={setSaludFC} className="w-full border bg-white p-2 rounded-lg" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-1">Temp. (°C)</label>
                              <DebouncedInput placeholder="36.5" value={saludTemp} onDebounce={setSaludTemp} className="w-full border bg-white p-2 rounded-lg" />
                            </div>
                            <div>
                              <label className="block text-slate-650 mb-1">Glicemia / SpO2</label>
                              <DebouncedInput placeholder="98% / 110" value={saludDato} onDebounce={setSaludDato} className="w-full border bg-white p-2 rounded-lg" />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3 text-xs">
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Motivo / Diagnóstico presuntivo</label>
                            <DebouncedTextarea value={saludMotivo} onDebounce={setSaludMotivo} placeholder="Ej. Dolor persistente de garganta con decaimiento general..." className="w-full border p-2 rounded-lg h-20" />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Conducta / Prescripción / Indicación de cuidado</label>
                            <DebouncedTextarea value={saludConducta} onDebounce={setSaludConducta} placeholder="Ej. Reposo por 24 horas, controles diarios..." className="w-full border p-2 rounded-lg h-20" />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold mb-1">Próximo Control Médico (Opcional)</label>
                            <input type="date" value={saludProximo} onChange={e => setSaludProximo(e.target.value)} className="w-full md:w-1/2 border p-2 rounded-lg text-sm" />
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                          <button 
                            onClick={() => handleAddSaludRegistro(false)} 
                            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition transform active:scale-95 shadow flex justify-center items-center gap-2"
                          >
                            <Save className="w-4 h-4" /> Guardar Registro
                          </button>
                          <button 
                            onClick={() => handleAddSaludRegistro(true)} 
                            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition transform active:scale-95 shadow flex justify-center items-center gap-2"
                          >
                            <Printer className="w-4 h-4" /> Guardar e Imprimir Ficha
                          </button>
                        </div>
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
                                  <span className="flex items-center gap-1.5">
                                    <b>Fecha:</b> {r.fecha} {r.hora}
                                    {r.localOnly && (
                                      <span className="text-[9px] uppercase font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full animate-pulse shadow-sm">
                                        ⚠️ local
                                      </span>
                                    )}
                                  </span>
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
                                  <button 
                                    onClick={() => descargarDocumentoPDFInstante("ficha", r)} 
                                    disabled={pdfLoading}
                                    className="p-1 px-2.5 bg-green-50 border border-green-200 hover:bg-green-100 disabled:opacity-50 text-green-700 font-extrabold rounded flex items-center gap-1 active:scale-95 transition"
                                  >
                                    📥 Guardar PDF
                                  </button>
                                  <button 
                                    onClick={() => imprimirFichaMedica(r)} 
                                    disabled={pdfLoading}
                                    className="p-1 px-2.5 border rounded hover:bg-slate-50 disabled:opacity-50 flex items-center gap-1 transition"
                                  >
                                    🖨️ Imprimir
                                  </button>
                                  {r.estado === "Activo" && (
                                    <button onClick={() => handleCerrarSaludRegistro(r.id)} className="p-1 px-2.5 bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 rounded">
                                      Dar de Alta / Cerrar
                                    </button>
                                  )}
                                  {!isUsuarioRestringido && (
                                    <button onClick={() => handleDeleteSaludRegistro(r.id)} className="p-1 text-red-500 hover:underline">
                                      Eliminar
                                    </button>
                                  )}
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

      {/* 3b. Modal Alarma de Desvíos de Seguridad Pendientes */}
      {showAlarmaSeguridadModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-700 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="text-xl font-black text-red-700 flex items-center gap-2">⚠️ Alarma de Seguridad: Desvíos Pendientes</h2>
              <button onClick={() => setShowAlarmaSeguridadModal(false)} className="p-1 hover:bg-slate-100 rounded">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Planilla de desvíos detectados que se encuentran actualmente pendientes de resolución.</p>
            <div className="space-y-3">
              {listAlarmaSeguridad.length === 0 ? (
                <p className="text-center text-slate-400 py-8">¡Excelente! No hay desvíos de seguridad pendientes.</p>
              ) : (
                listAlarmaSeguridad.map(des => (
                  <div key={des.id} className="border p-4 rounded-xl bg-red-50/20 border-red-200 space-y-2 text-xs">
                    <div className="flex justify-between items-center bg-red-100/50 p-2 rounded-lg">
                      <div><b>Nro Desvío:</b> <span className="font-bold">{des.numero}</span></div>
                      <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] ${des.prioridad === "Crítico" ? "bg-red-200 text-red-800 animate-pulse" : des.prioridad === "Alto" ? "bg-orange-200 text-orange-800" : "bg-yellow-200 text-yellow-800"}`}>
                        {des.prioridad.toUpperCase()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-slate-600">
                      <div><b>Área/Planta:</b> {des.area}</div>
                      <div><b>Fecha Reporte:</b> {des.fecha}</div>
                      <div><b>Tipo de Peligro:</b> {des.tipo}</div>
                      <div><b>Plazo Límite:</b> <span className="font-bold text-red-700">{des.fechaLimite || "Inmediato"}</span></div>
                    </div>
                    <div><b>Responsable / Sector:</b> <span className="font-medium text-slate-800">{des.resp}</span></div>
                    <div className="bg-white p-2 rounded border border-slate-100">
                      <b>Descripción del Hallazgo:</b>
                      <p className="text-slate-750 mt-0.5">{des.desc}</p>
                    </div>
                    {des.riesgos && (
                      <div className="text-slate-500">
                        <b>Riesgos Asociados:</b> {des.riesgos}
                      </div>
                    )}
                    <div className="text-right flex justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
                      <button
                        onClick={() => {
                          setModuloActivo("seguridad");
                          setSeguridadPage("desvios");
                          setShowAlarmaSeguridadModal(false);
                        }}
                        className="py-1 px-3 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold transition flex items-center gap-1 shadow-sm"
                      >
                        Gestionar Solución en Módulo SSO
                      </button>
                    </div>
                  </div>
                ))
              )}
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

      {/* Modal Programar Checklist Mensual */}
      {showChecklistMensualFormModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-600">
            <h3 className="font-bold text-lg text-slate-800">
              {checklistMensualEditItem ? "Editar Actividad Planificada" : "Programar Nueva Actividad SSO"}
            </h3>
            
            <form onSubmit={handleSaveChecklistMensualItem} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wide text-[10px]">Fecha Planificada</label>
                <input 
                  type="date" 
                  value={newCmFecha} 
                  onChange={e => setNewCmFecha(e.target.value)} 
                  className="w-full border p-2 rounded-lg outline-none focus:border-red-500 font-semibold text-slate-700 bg-white" 
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wide text-[10px]">Responsable Asignado</label>
                <select
                  value={newCmResponsable}
                  onChange={e => setNewCmResponsable(e.target.value)}
                  className="w-full border p-2 rounded-lg outline-none focus:border-red-500 font-semibold text-slate-700 bg-white cursor-pointer"
                  required
                >
                  <option value="">-- Seleccione Responsable --</option>
                  <option value="Lic. Arnold Martínez">Lic. Arnold Martínez</option>
                  <option value="Tec. Jorge Miranda">Tec. Jorge Miranda</option>
                  <option value="Dra. Ruth Samudio">Dra. Ruth Samudio</option>
                  <option value="Enf. Carolina Espínola">Enf. Carolina Espínola</option>
                </select>
                <div className="mt-1.5">
                  <input
                    type="text"
                    placeholder="O escriba otro responsable..."
                    value={newCmResponsable}
                    onChange={e => setNewCmResponsable(e.target.value)}
                    className="w-full border p-1.5 rounded bg-slate-50 text-[11px] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wide text-[10px]">Área / Sector / Planta</label>
                <select
                  value={newCmArea}
                  onChange={e => setNewCmArea(e.target.value)}
                  className="w-full border p-2 rounded-lg outline-none focus:border-red-500 font-semibold text-slate-700 bg-white cursor-pointer"
                >
                  <option value="">-- Seleccione Área o escriba abajo --</option>
                  <option value="Embarque">Embarque</option>
                  <option value="Playa de Faena">Playa de Faena</option>
                  <option value="Laboratorio">Laboratorio</option>
                  <option value="Caldera">Caldera</option>
                  <option value="Venta Local">Venta Local</option>
                  <option value="Empaque Secundario">Empaque Secundario</option>
                  <option value="Despostada">Despostada</option>
                  <option value="Menudencia">Menudencia</option>
                  <option value="Depósito de Insumos">Depósito de Insumos</option>
                  <option value="Cocina">Cocina</option>
                  <option value="Taller de Mantenimiento">Taller de Mantenimiento</option>
                  <option value="Sala de Máquinas I">Sala de Máquinas I</option>
                  <option value="Sala de Máquinas II">Sala de Máquinas II</option>
                  <option value="Efluentes">Efluentes</option>
                </select>
                <div className="mt-1.5">
                  <input
                    type="text"
                    placeholder="O escriba un área personalizada..."
                    value={newCmArea}
                    onChange={e => setNewCmArea(e.target.value)}
                    className="w-full border p-1.5 rounded bg-slate-50 text-[11px] outline-none"
                    required
                  />
                </div>
              </div>

              {checklistMensualEditItem && (
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-600 block mb-1">Estado actual:</span>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${checklistMensualEditItem.verificado ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                      {checklistMensualEditItem.verificado ? "Realizado" : "Pendiente"}
                    </span>
                    {checklistMensualEditItem.verificado && (
                      <span className="text-[10px] text-slate-500">
                        Por {checklistMensualEditItem.verificadoPor} el {checklistMensualEditItem.fechaVerificacion}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowChecklistMensualFormModal(false);
                    setChecklistMensualEditItem(null);
                  }}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition shadow"
                >
                  {checklistMensualEditItem ? "Guardar Cambios" : "Programar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Modal Agregar Actividad */}
      {showActividadModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-600">
            <h3 className="font-bold text-lg text-slate-800">{editingActividadId ? "Editar Actividad Diaria SSO" : "Agregar Actividad Diaria SSO"}</h3>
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
                <DebouncedTextarea value={newActTexto} onDebounce={setNewActTexto} className="w-full border p-2 rounded-lg h-24" placeholder="Ej. Recorrido, inspección, charla..." />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Lugar / Sector / Planta</label>
                <DebouncedInput value={newActArea} onDebounce={setNewActArea} className="w-full border p-2 rounded-lg" placeholder="Sala de Faena" />
              </div>
              
              <div>
                <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1">
                  <Camera className="w-4 h-4 text-red-600" />
                  Agregar Fotos de Evidencia (Una o Varias)
                </label>
                
                <div className="flex gap-3 mb-3">
                  {/* Camera Trigger */}
                  <label className="flex-1 border-2 border-dashed border-red-200 hover:border-red-500 bg-red-50/20 hover:bg-red-50/50 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Camera className="w-5 h-5 text-red-600 animate-pulse" />
                    <span className="font-extrabold text-[9px] text-red-700 text-center uppercase leading-tight">TOMAR CON CÁMARA</span>
                    <span className="text-[8px] text-slate-400">Captura directa</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setNewActFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>

                  {/* Standard File Picker */}
                  <label className="flex-1 border-2 border-dashed border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Upload className="w-5 h-5 text-slate-500" />
                    <span className="font-extrabold text-[9px] text-slate-700 text-center uppercase leading-tight">SUBIR ARCHIVOS</span>
                    <span className="text-[8px] text-slate-400">Seleccionar fotos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setNewActFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {getFotosList(newActFoto).length > 0 && (
                  <div className="border rounded-xl p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between items-center border-b pb-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Imágenes Cargadas ({getFotosList(newActFoto).length})</span>
                      <button
                        type="button"
                        onClick={() => setNewActFoto("")}
                        className="text-[9px] text-red-600 hover:underline font-bold"
                      >
                        Quitar todas
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {getFotosList(newActFoto).map((fUrl, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border bg-white group shadow-sm">
                          <img src={fUrl} alt={`Vista ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              setNewActFoto(prev => removeFotoFromField(prev, idx));
                            }}
                            className="absolute top-1 right-1 bg-red-600/90 hover:bg-red-700 text-white rounded-full p-1 shadow-md transition-all duration-150"
                            title="Eliminar"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={handleAddActividad} className="flex-1 py-2 bg-red-600 text-white font-bold rounded-lg shadow">{editingActividadId ? "Guardar Cambios" : "Guardar"}</button>
                <button onClick={() => { setShowActividadModal(false); setEditingActividadId(null); }} className="flex-1 py-2 border rounded-lg hover:bg-slate-100 font-bold">Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. Modal Agregar Desvio */}
      {showDesvioModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-600 my-8">
            <h3 className="font-bold text-lg text-slate-800">{editingDesvioId ? "Editar Desvío de Seguridad" : "Registrar Nuevo Desvío de Seguridad"}</h3>
            <form onSubmit={handleAddDesvio} className="space-y-4 text-xs">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 mb-1">N° Correlativo de Desvío</label>
                  <DebouncedInput value={newDesNumero} onDebounce={setNewDesNumero} placeholder="Ej. DS-2026-003" className="w-full border p-2 rounded-lg" />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Fecha</label>
                  <input type="date" value={newDesFecha} onChange={e => setNewDesFecha(e.target.value)} className="w-full border p-2 rounded-lg" />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Lugar / Área</label>
                  <DebouncedInput value={newDesArea} onDebounce={setNewDesArea} placeholder="Cámaras de refrigeración" className="w-full border p-2 rounded-lg" />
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
                <div className="md:col-span-2 bg-slate-50 p-3 rounded-xl border border-slate-250 space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-slate-700 font-extrabold text-[10px] uppercase tracking-wider">Responsables de la acción correctiva</label>
                    <button
                      type="button"
                      onClick={() => setNewDesRespList(prev => [...prev, { nombre: "", tarea: "", fecha: "" }])}
                      className="text-[9px] font-extrabold bg-red-600 hover:bg-red-700 text-white px-2 py-0.5 rounded shadow-xs transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>➕</span> Agregar Responsable
                    </button>
                  </div>
                  
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {newDesRespList.map((resp, index) => (
                      <div key={index} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center bg-white p-2 rounded-xl border border-slate-200 shadow-xs">
                        <div className="flex-1 min-w-[120px]">
                          <input
                            type="text"
                            value={resp.nombre}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNewDesRespList(prev => prev.map((item, idx) => idx === index ? { ...item, nombre: val } : item));
                            }}
                            placeholder={`Nombre del encargado ${index + 1}`}
                            className="w-full border p-2 rounded-lg bg-white text-xs shadow-xs focus:ring-1 focus:ring-red-500 font-bold"
                          />
                        </div>
                        <div className="flex-1 min-w-[160px]">
                          <input
                            type="text"
                            value={resp.tarea || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNewDesRespList(prev => prev.map((item, idx) => idx === index ? { ...item, tarea: val } : item));
                            }}
                            placeholder="¿Qué va a hacer? (Acción / Tarea)"
                            className="w-full border p-2 rounded-lg bg-white text-xs shadow-xs focus:ring-1 focus:ring-red-500 text-slate-700"
                          />
                        </div>
                        <div className="w-[140px] flex gap-1 items-center shrink-0">
                          <input
                            type="text"
                            value={resp.fecha || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNewDesRespList(prev => prev.map((item, idx) => idx === index ? { ...item, fecha: val } : item));
                            }}
                            placeholder="Fecha correcc."
                            className="w-full border p-2 rounded-lg bg-white text-xs shadow-xs focus:ring-1 focus:ring-red-500 font-mono text-center text-slate-800 font-bold"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const todayStr = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
                              setNewDesRespList(prev => prev.map((item, idx) => idx === index ? { ...item, fecha: todayStr } : item));
                            }}
                            className="bg-slate-100 hover:bg-slate-200 text-[10px] p-2 rounded-lg border border-slate-300 transition shrink-0 cursor-pointer"
                            title="Poner fecha de hoy"
                          >
                            📅
                          </button>
                        </div>
                        {newDesRespList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setNewDesRespList(prev => prev.filter((_, idx) => idx !== index));
                            }}
                            className="bg-red-50 hover:bg-red-150 text-red-600 font-bold p-2 rounded-lg border border-red-200 transition cursor-pointer text-xs self-end sm:self-auto flex items-center justify-center min-w-[32px] h-[32px]"
                            title="Quitar"
                          >
                            ❌
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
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
                <div>
                  <label className="block text-slate-700 font-bold mb-1">¿Desvío Cerrado?</label>
                  <select 
                    value={newDesEstado} 
                    onChange={e => {
                      const val = e.target.value as "Pendiente" | "Solucionado";
                      setNewDesEstado(val);
                      if (val === "Solucionado" && !newDesFechaResolucion) {
                        setNewDesFechaResolucion(new Date().toISOString().slice(0, 10));
                      }
                    }} 
                    className="w-full border p-2 rounded-lg bg-white font-bold"
                  >
                    <option value="Pendiente">❌ NO (Pendiente)</option>
                    <option value="Solucionado">✅ SI (Cerrado)</option>
                  </select>
                </div>
                {newDesEstado === "Solucionado" && (
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Fecha Real de Cierre</label>
                    <input 
                      type="date" 
                      value={newDesFechaResolucion} 
                      onChange={e => setNewDesFechaResolucion(e.target.value)} 
                      className="w-full border p-2 rounded-lg bg-white font-bold" 
                    />
                  </div>
                )}
              </div>

              {newDesEstado === "Solucionado" && (
                <div className="bg-green-50/55 border border-green-200 rounded-xl p-3 space-y-3">
                  <h4 className="font-extrabold text-green-805 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                    ⚙️ Detalles de la Solución
                  </h4>
                  
                  <div>
                    <label className="block text-slate-650 font-bold mb-1">Descripción de la resolución</label>
                    <DebouncedTextarea 
                      value={newDesResolucion} 
                      onDebounce={setNewDesResolucion} 
                      placeholder="Describa cómo se solucionó..." 
                      className="w-full border p-2 rounded-lg h-16 bg-white text-xs text-slate-800" 
                      required={newDesEstado === "Solucionado"}
                    />
                  </div>

                  <div>
                    <label className="block text-slate-650 font-bold mb-1 flex items-center gap-1">
                      <Camera className="w-3.5 h-3.5 text-green-600" />
                      Fotos Evidencia de Solución
                    </label>
                    
                    <div className="flex gap-2">
                       <label className="flex-1 border border-dashed border-green-200 hover:border-green-500 bg-white hover:bg-green-50/30 rounded-lg p-2.5 flex items-center justify-center gap-1.5 cursor-pointer transition text-center font-bold text-[10px] text-green-800 uppercase shadow-xs">
                        📷 Cámara
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={e => {
                            handleMultipleFiles(e.target.files, (newPhotos) => {
                              setNewDesFotoResolucion(prev => {
                                const list = getFotosList(prev);
                                return [...list, ...newPhotos].join("|");
                              });
                            });
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                      <label className="flex-1 border border-dashed border-slate-200 hover:border-slate-400 bg-white hover:bg-slate-50 rounded-lg p-2.5 flex items-center justify-center gap-1.5 cursor-pointer transition text-center font-bold text-[10px] text-slate-700 uppercase shadow-xs">
                        📁 Subir
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={e => {
                            handleMultipleFiles(e.target.files, (newPhotos) => {
                              setNewDesFotoResolucion(prev => {
                                const list = getFotosList(prev);
                                return [...list, ...newPhotos].join("|");
                              });
                            });
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {getFotosList(newDesFotoResolucion).length > 0 && (
                      <div className="grid grid-cols-4 gap-1.5 mt-2">
                        {getFotosList(newDesFotoResolucion).map((fUrl, idx) => (
                          <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border bg-white group shadow-xs">
                            <img src={fUrl} alt={`Resolución ${idx + 1}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                setNewDesFotoResolucion(prev => removeFotoFromField(prev, idx));
                              }}
                              className="absolute top-0.5 right-0.5 bg-red-600 hover:bg-red-700 text-white rounded-full p-0.5 shadow-sm transition"
                              title="Quitar"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-600 mb-1">Descripción del desvío observado</label>
                <DebouncedTextarea value={newDesDesc} onDebounce={setNewDesDesc} placeholder="Describa el acontecimiento..." className="w-full border p-2 rounded-lg h-16" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Riesgos asociados directos</label>
                <DebouncedTextarea value={newDesRiesgos} onDebounce={setNewDesRiesgos} placeholder="Ej. Caída al mismo nivel, golpes..." className="w-full border p-2 rounded-lg h-16" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Acción inmediata propuesta</label>
                <DebouncedTextarea value={newDesSol} onDebounce={setNewDesSol} placeholder="Acción inmediata o planificada..." className="w-full border p-2 rounded-lg h-16" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1 font-bold">Observaciones / Comentarios adicionales (Aparece en la hoja impresa)</label>
                <DebouncedTextarea value={newDesObs} onDebounce={setNewDesObs} placeholder="Ej. Comentarios adicionales del caso, notas de seguimiento o detalles de auditoría..." className="w-full border p-2 rounded-lg h-16" />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1">
                  <Camera className="w-4 h-4 text-red-600" />
                  Agregar Fotos de Evidencia (Una o Varias)
                </label>
                <p className="text-[10px] text-slate-500 leading-relaxed -mt-1 mb-2">
                  📸 <strong>Completa automáticamente la Actividad Diaria:</strong> Al registrar este desvío, se generará automáticamente un registro de Actividad Diaria en la Bitácora de Actividades con esta evidencia fotográfica.
                </p>
                
                <div className="flex gap-3 mb-3">
                  {/* Camera Trigger */}
                  <label className="flex-1 border-2 border-dashed border-red-200 hover:border-red-500 bg-red-50/20 hover:bg-red-50/50 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Camera className="w-5 h-5 text-red-600 animate-pulse" />
                    <span className="font-extrabold text-[9px] text-red-700 text-center uppercase leading-tight">TOMAR CON CÁMARA</span>
                    <span className="text-[8px] text-slate-400">Captura directa</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setNewDesFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>

                  {/* Standard File Picker */}
                  <label className="flex-1 border-2 border-dashed border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Upload className="w-5 h-5 text-slate-500" />
                    <span className="font-extrabold text-[9px] text-slate-700 text-center uppercase leading-tight">SUBIR ARCHIVOS</span>
                    <span className="text-[8px] text-slate-400">Seleccionar fotos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setNewDesFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {getFotosList(newDesFoto).length > 0 && (
                  <div className="border rounded-xl p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between items-center border-b pb-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Imágenes Cargadas ({getFotosList(newDesFoto).length})</span>
                      <button
                        type="button"
                        onClick={() => setNewDesFoto("")}
                        className="text-[9px] text-red-600 hover:underline font-bold"
                      >
                        Quitar todas
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {getFotosList(newDesFoto).map((fUrl, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border bg-white group shadow-sm">
                          <img src={fUrl} alt={`Vista ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              setNewDesFoto(prev => removeFotoFromField(prev, idx));
                            }}
                            className="absolute top-1 right-1 bg-red-600/90 hover:bg-red-700 text-white rounded-full p-1 shadow-md transition-all duration-150"
                            title="Eliminar"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow">{editingDesvioId ? "Guardar Cambios" : "Confirmar y Guardar"}</button>
                <button type="button" onClick={() => { setShowDesvioModal(false); setEditingDesvioId(null); }} className="flex-1 py-2.5 border rounded-lg hover:bg-slate-100 font-bold">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* End of Main Web Experience Layout Wrapper */}
      </div>
      )}

      {/* ======================= PRINT ONLY FORMAT VIEWS ======================= */}
      <div className={showPreviewScreen ? "print-only-wrapper" : "absolute opacity-0 pointer-events-none left-[-9999px] top-[-9999px] z-[-9999] w-[800px] bg-white text-black"}>
      {/* Printable Sheet for Desvio Format */}
      {printDesvioTarget && (() => {
        const isCondicion = ["condición", "condicion", "insegura", "eléctrico", "mecánico", "limpieza"].some(c => printDesvioTarget.tipo?.toLowerCase().includes(c));
        const isActo = !isCondicion;
        const isCerradoSI = printDesvioTarget.estado === "Solucionado";
        const isCerradoNO = !isCerradoSI;
        const priorityVal = (printDesvioTarget.prioridad || "").toLowerCase().trim();
        const isUrgente = priorityVal === "urgente" || priorityVal.includes("urgente") || priorityVal === "crítico" || priorityVal === "critico" || priorityVal === "alto" || priorityVal === "alta";
        const isModerado = priorityVal === "moderado" || priorityVal.includes("moderado") || priorityVal === "medio" || priorityVal === "media" || !priorityVal;
        const isTolerable = priorityVal === "tolerable" || priorityVal.includes("tolerable") || priorityVal === "bajo" || priorityVal === "baja";
        return (
          <div className="bg-white text-black p-2 font-sans text-[11px] leading-tight w-[100%] max-w-[800px] mx-auto print-desvio-sheet">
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
                     <div className="w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-black text-xs bg-white text-slate-900">
                       {isCondicion ? "✔" : ""}
                     </div>
                   </div>
                   <div className="text-center font-bold">
                     <span className="font-black uppercase text-[12px] tracking-wider border-b border-slate-900 pb-0.5">Descripción</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <span className="font-extrabold text-[10px] uppercase text-slate-600">Acto Inseguro</span>
                     <div className="w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-black text-xs bg-white text-slate-900">
                       {isActo ? "✔" : ""}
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
                   <span className="flex flex-col items-center"><span>Acción Inmediata</span>
                   <span className="text-[7.5px] font-medium lowercase italic mt-0.5 normal-case">(si procede)</span></span>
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
                     <div className="w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-black text-xs bg-white text-slate-900">
                       {isUrgente ? "✔" : ""}
                     </div>
                   </div>
                   <div className="col-span-7 p-1.5 flex items-center font-bold pl-3 text-slate-600">No continuar tareas hasta el control</div>
                 </div>

                 <div className="grid grid-cols-12 border-b border-slate-900">
                   <div className="col-span-3 p-1.5 font-bold border-r border-slate-900 flex items-center pl-3">Moderado</div>
                   <div className="col-span-2 border-r border-slate-900 p-1.5 flex items-center justify-center">
                     <div className="w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-black text-xs bg-white text-slate-900">
                       {isModerado ? "✔" : ""}
                     </div>
                   </div>
                   <div className="col-span-7 p-1.5 flex items-center font-bold pl-3 text-slate-600">1 semana, establecer controles administrativos</div>
                 </div>

                 <div className="grid grid-cols-12">
                   <div className="col-span-3 p-1.5 font-bold border-r border-slate-900 flex items-center pl-3">Tolerable</div>
                   <div className="col-span-2 border-r border-slate-900 p-1.5 flex items-center justify-center">
                     <div className="w-10 h-5 border-2 border-slate-900 rounded-full flex items-center justify-center font-black text-xs bg-white text-slate-900">
                       {isTolerable ? "✔" : ""}
                     </div>
                   </div>
                   <div className="col-span-7 p-1.5 flex items-center font-bold pl-3 text-slate-600">1 mes Planificar controles dentro del plan mensual</div>
                 </div>
               </div>

               {/* 9. Acción Correctiva (Con múltiples columnas y filas dinámicas) */}
               <div className="border-b border-slate-900 bg-white">
                 <div className="bg-slate-200 text-center font-black text-[10px] uppercase py-1 tracking-wider border-b border-slate-900 text-slate-705 flex justify-between items-center px-4">
                   <span className="flex-1 text-center font-black text-[10px]">Acción Correctiva</span>
                   <button
                     type="button"
                     onClick={addAccionCorrectivaRow}
                     className="print:hidden bg-slate-750 hover:bg-slate-800 text-white font-extrabold text-[8.5px] uppercase px-2 py-0.5 rounded transition flex items-center gap-1 shadow cursor-pointer"
                   >
                     <span>➕</span> Agregar Fila
                   </button>
                 </div>
                 
                 {/* Table headers */}
                 <div className="grid grid-cols-12 border-b border-slate-900">
                   <div className="col-span-7 border-r border-slate-900 bg-slate-100 p-1.5 font-black uppercase text-[8.5px] text-slate-600 text-center flex items-center justify-center">
                     Descripción de la acción
                   </div>
                   <div className="col-span-2 border-r border-slate-900 bg-slate-100 p-1.5 font-black uppercase text-[8.5px] text-slate-600 text-center flex items-center justify-center">
                     Fecha
                   </div>
                   <div className="col-span-3 bg-slate-100 p-1.5 font-black uppercase text-[8.5px] text-slate-600 text-center flex items-center justify-center">
                     Firma del responsable
                   </div>
                 </div>
                 
                 {/* Table rows */}
                 <div className="divide-y divide-slate-400">
                   {printDesvioAcciones.map((item, idx) => (
                     <div key={idx} className="grid grid-cols-12 items-stretch min-h-[55px] bg-white relative group">
                       {/* Column 1: Descripción de la acción */}
                       <div className="col-span-7 border-r border-slate-900 p-1.5 flex flex-col justify-center">
                         <textarea
                           rows={2}
                           value={item.accion}
                           onChange={(e) => updateAccionRow(idx, 'accion', e.target.value)}
                           placeholder="Describa la acción correctiva realizada..."
                           className="w-full bg-slate-50 border border-slate-300 rounded p-1 text-[11px] font-bold focus:bg-white text-slate-800 leading-normal font-sans resize-y print:bg-transparent print:border-0 print:p-0 print:text-[11px] print:font-bold print:leading-relaxed print:text-slate-900 print:shadow-none print:ring-0 select-text"
                         />
                       </div>
                       
                       {/* Column 2: Fecha */}
                       <div className="col-span-2 border-r border-slate-900 p-1.5 flex flex-col justify-center items-center">
                         <input
                           type="text"
                           value={item.fecha}
                           onChange={(e) => updateAccionRow(idx, 'fecha', e.target.value)}
                           placeholder="D/M/AAAA"
                           className="w-full bg-slate-50 border border-slate-300 rounded p-1 text-[11px] font-bold text-center font-mono focus:bg-white text-slate-800 print:bg-transparent print:border-0 print:p-0 print:text-[11px] print:text-slate-900 print:font-bold print:shadow-none print:ring-0 select-text"
                         />
                       </div>
                       
                       {/* Column 3: Firma del responsable */}
                       <div className="col-span-3 p-1.5 flex flex-col justify-center items-stretch relative">
                         <div className="flex flex-col items-center justify-center h-full">
                           {/* Dotted line for printing */}
                           <div className="hidden print:block w-[85%] border-t border-dotted border-slate-600 mb-1.5 mt-4"></div>
                           
                           <input
                             type="text"
                             value={item.responsable}
                             onChange={(e) => updateAccionRow(idx, 'responsable', e.target.value)}
                             placeholder="Nombre/Cargo"
                             className="w-full bg-slate-50 border border-slate-300 rounded p-1 text-[10px] text-center font-bold focus:bg-white text-slate-800 print:bg-transparent print:border-0 print:p-0 print:text-[10px] print:text-slate-900 print:font-extrabold print:shadow-none print:ring-0 print:mt-1 select-text"
                           />
                           
                           <span className="hidden print:block text-[6.5px] text-slate-400 font-extrabold tracking-wider uppercase mt-1">Firma del Responsable</span>
                         </div>

                         {/* Delete row button (only on-screen and if multiple rows exist) */}
                         {printDesvioAcciones.length > 1 && (
                           <button
                             type="button"
                             onClick={() => removeAccionRow(idx)}
                             className="print:hidden absolute right-1 top-1 opacity-0 group-hover:opacity-100 hover:text-red-700 text-red-500 font-bold text-xs p-1 transition cursor-pointer font-sans"
                             title="Eliminar fila"
                           >
                             ❌
                           </button>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>

               {/* 10. Estado y Fechas de Cierre */}
               <div className="grid grid-cols-12 border-b border-slate-900 text-[10px] bg-white select-none">
                 {/* Col 1: Desvío Cerrado SI/NO (col-span-4) */}
                 <div className="col-span-5 border-r border-slate-900 p-2 flex items-center justify-between">
                   <span className="font-extrabold text-slate-500 uppercase text-[8.5px]">Desvío Cerrado:</span>
                   <div className="flex items-center gap-4">
                     <div className="flex items-center gap-1.5">
                       <span className="font-extrabold text-[9.5px]">SI</span>
                       <div className="w-8 h-4 border border-slate-950 rounded flex items-center justify-center font-black text-[10px] bg-white text-slate-950">
                         {isCerradoSI ? "✔" : ""}
                       </div>
                     </div>
                     <div className="flex items-center gap-1.5">
                       <span className="font-extrabold text-[9.5px]">NO</span>
                       <div className="w-8 h-4 border border-slate-950 rounded flex items-center justify-center font-black text-[10px] bg-white text-slate-950">
                         {isCerradoNO ? "✔" : ""}
                       </div>
                     </div>
                   </div>
                 </div>

                 {/* Col 2: Fecha Límite Vencimiento (col-span-3) */}
                 <div className="col-span-3 border-r border-slate-900 p-2 flex flex-col justify-center">
                   <span className="font-extrabold text-slate-500 uppercase text-[8px] block mb-0.5">F. Límite Vencimiento:</span>
                   <span className="font-mono font-extrabold text-slate-900 text-[10px] border-b border-dotted border-black pb-0.5 w-full text-center">
                     {printDesvioTarget.fechaLimite || "-"}
                   </span>
                 </div>

                 {/* Col 3: Fecha Real de Cierre (col-span-4) */}
                 <div className="col-span-4 p-2 flex flex-col justify-center">
                   <span className="font-extrabold text-slate-500 uppercase text-[8px] block mb-0.5">Fecha Real de Cierre:</span>
                   <span className="font-mono font-extrabold text-slate-900 text-[10px] border-b border-dotted border-black pb-0.5 w-full text-center">
                     {printDesvioTarget.fechaResolucion || "_____/_____/__________"}
                   </span>
                 </div>
               </div>

               {/* 11. Observaciones */}
               <div className="bg-white border-b border-slate-900">
                 <div className="bg-slate-200 text-center font-black text-[10px] uppercase py-1 tracking-wider border-b border-slate-900 text-slate-700">
                   Observaciones
                 </div>
                 <div className="p-3 min-h-[85px] text-[11px] font-bold text-slate-800 bg-white whitespace-pre-wrap leading-relaxed">
                   {printDesvioTarget.obs || <span className="text-slate-300 italic font-medium">Sin observaciones cargadas.</span>}
                 </div>
               </div>

               {/* 12. Firmas y Firmantes */}
               <div className="text-center bg-white p-4 flex flex-col items-center justify-center min-h-[110px]">
                 <div className="w-72 flex flex-col items-center">
                   <div className="w-[85%] border-t border-dotted border-slate-600 mb-2 mt-8"></div>
                   <div className="text-[10px] font-black uppercase text-slate-700 tracking-wider">Departamento SSO</div>
                   <span className="text-[7.5px] text-slate-400 font-black tracking-widest uppercase mt-1">Firma y Sello</span>
                 </div>
               </div>
               <div className="hidden">
                 <div className="border-r border-slate-900">
                   <div className="bg-slate-100 border-b border-slate-900 font-black py-1 text-[9px] uppercase text-slate-600">Departamento SSO</div>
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
                <div className="space-y-6 bg-white">
                  {printDesvioTarget.foto && (
                    <div>
                      <div className="text-[9px] font-black text-slate-500 uppercase mb-2">① Fotos de Evidencia Inicial ({getFotosList(printDesvioTarget.foto).length})</div>
                      <div className="grid grid-cols-2 gap-4">
                        {getFotosList(printDesvioTarget.foto).map((fUrl, idx) => (
                          <div key={idx} className="border border-slate-300 rounded-xl p-2 text-center bg-white flex flex-col items-center justify-center">
                            <img src={fUrl} alt={`Evidencia Inicial ${idx+1}`} className="max-h-48 rounded-lg object-contain border border-slate-200 bg-white" referrerPolicy="no-referrer" />
                            <span className="text-[8px] text-slate-400 mt-1 font-mono">Evidencia Inicial - Imagen {idx+1}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {printDesvioTarget.fotoResolucion && (
                    <div className="mt-4">
                      <div className="text-[9px] font-black text-green-700 uppercase mb-2">② Fotos de Evidencia de Solución ({getFotosList(printDesvioTarget.fotoResolucion).length})</div>
                      <div className="grid grid-cols-2 gap-4">
                        {getFotosList(printDesvioTarget.fotoResolucion).map((fUrl, idx) => (
                          <div key={idx} className="border border-slate-300 rounded-xl p-2 text-center bg-white flex flex-col items-center justify-center">
                            <img src={fUrl} alt={`Evidencia Solución ${idx+1}`} className="max-h-48 rounded-lg object-contain border border-slate-200 bg-white" referrerPolicy="no-referrer" />
                            <span className="text-[8px] text-green-700 mt-1 font-mono">Solución - Imagen {idx+1}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Printable Sheet for Ficha Clinical Card */}
      {printFichaTarget && (() => {
        const emp = empleados.find(e => e.legajo === printFichaTarget?.legajo);
        const isDr = !!((printFichaTarget.rolProfesional && printFichaTarget.rolProfesional.toLowerCase().includes("médico")) || 
                        (printFichaTarget.medico && printFichaTarget.medico.toLowerCase().startsWith("dr.")));
        let nombres = "";
        let apellidos = "";
        if (emp) {
          nombres = emp.nombre;
          apellidos = emp.apellido;
        } else if (printFichaTarget?.colaborador) {
          const parts = printFichaTarget.colaborador.trim().split(/\s+/);
          if (parts.length >= 2) {
            nombres = parts.slice(0, Math.ceil(parts.length / 2)).join(" ");
            apellidos = parts.slice(Math.ceil(parts.length / 2)).join(" ");
          } else {
            nombres = printFichaTarget.colaborador;
            apellidos = "";
          }
        }

        return (
          <div className="bg-white text-black p-4 font-sans w-[100%] max-w-[800px] mx-auto print-ficha-sheet">
            <div className="border-2 border-slate-800 p-0 w-full font-sans text-xs flex flex-col">
              {/* Header Box */}
              <div className="grid grid-cols-12 border-b border-black">
                {/* Left Logo / Company info */}
                <div className="col-span-9 p-3 flex items-center gap-3">
                  <img src="/frigochaco_logo.png" alt="FRIGOCHACO" className="h-14 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  <div className="flex-1 text-center pr-2">
                    <div className="text-[9px] font-black tracking-tight text-slate-800 uppercase leading-none">
                      COOPERATIVA COLONIZADORA MULTIACTIVA FERNHEIM LTDA.
                    </div>
                    <div className="text-[10px] font-bold text-slate-700 uppercase mt-1 tracking-tight leading-none">
                      FRIGORÍFICO FRIGOCHACO
                    </div>
                    <div className="text-xl font-black text-slate-900 uppercase tracking-widest mt-2 underline underline-offset-4">
                      FICHA MÉDICA
                    </div>
                  </div>
                </div>
                
                {/* Right Metadata table */}
                <div className="col-span-3 border-l border-black text-[9px] flex flex-col justify-stretch select-none">
                  <div className="grid grid-cols-12 items-center border-b border-black py-1 px-1.5 flex-1">
                    <div className="col-span-4 font-bold uppercase text-[8px]">CÓDIGO</div>
                    <div className="col-span-8 font-mono font-medium text-slate-800">: FMD-SSO-001</div>
                  </div>
                  <div className="grid grid-cols-12 items-center border-b border-black py-1 px-1.5 flex-1">
                    <div className="col-span-4 font-bold uppercase text-[8px]">VERSIÓN</div>
                    <div className="col-span-8 font-mono font-medium text-slate-800">: 01</div>
                  </div>
                  <div className="grid grid-cols-12 items-center border-b border-black py-1 px-1.5 flex-1">
                    <div className="col-span-4 font-bold uppercase text-[8px]">FECHA</div>
                    <div className="col-span-8 font-mono font-medium text-slate-800">: 21 / 10 / 2020</div>
                  </div>
                  <div className="grid grid-cols-12 items-center border-b border-black py-1 px-1.5 flex-1">
                    <div className="col-span-4 font-bold uppercase text-[8px]">REVISIÓN</div>
                    <div className="col-span-8 font-mono font-medium text-slate-800">: 00</div>
                  </div>
                  <div className="grid grid-cols-12 items-center py-1 px-1.5 flex-1">
                    <div className="col-span-4 font-bold uppercase text-[8px]">FECHA</div>
                    <div className="col-span-8 font-mono font-medium text-slate-800">: 21 / 10 / 2020</div>
                  </div>
                </div>
              </div>

              {/* Personal Details Row */}
              <div className="grid grid-cols-12 border-b border-black font-semibold">
                <div className="col-span-2 bg-slate-200 border-r border-black p-2 font-bold flex items-center justify-center text-center">
                  Nombres:
                </div>
                <div className="col-span-3 border-r border-black p-2 font-black text-slate-950 flex items-center">
                  {nombres}
                </div>
                <div className="col-span-2 bg-slate-200 border-r border-black p-2 font-bold flex items-center justify-center text-center">
                  Apellidos:
                </div>
                <div className="col-span-2 border-r border-black p-2 font-bold text-slate-950 flex items-center">
                  {apellidos}
                </div>
                <div className="col-span-2 bg-slate-200 border-r border-black p-1 font-bold flex items-center justify-center text-center text-[10px] leading-tight">
                  Nro. de Legajo:
                </div>
                <div className="col-span-1 p-2 font-black text-slate-950 flex items-center justify-center text-center text-xs">
                  {printFichaTarget.legajo}
                </div>
              </div>

              {/* Consultation Info Area */}
              <div className="grid grid-cols-12 bg-slate-200 border-b border-black p-2 font-extrabold text-xs uppercase select-none">
                <div className="col-span-8">CONSULTA MEDICA</div>
                <div className="col-span-4 text-right">FECHA: {printFichaTarget.fecha} {printFichaTarget.hora ? `- HORA: ${printFichaTarget.hora}` : ""}</div>
              </div>

              {/* Motivo de la consulta */}
              <div className="border-b border-black p-3 space-y-2 text-xs min-h-[150px] flex flex-col justify-between">
                <div>
                  <div className="font-bold underline text-[11px] mb-1">Motivo de la consulta_</div>
                  <p className="text-slate-950 whitespace-pre-wrap text-[11px] font-semibold pl-2 leading-relaxed">
                    {printFichaTarget.motivo}
                  </p>
                </div>
                
                {/* Signos Vitales integrated elegantly inside Consulta Medica */}
                <div className="bg-slate-50 border border-slate-300 p-2 rounded grid grid-cols-4 gap-4 text-[10px] font-bold mt-4 select-none">
                  <div><b>P.A (mmHg):</b> <span className="underline ml-1 font-extrabold text-slate-900">{printFichaTarget.pa || "N/A"}</span></div>
                  <div><b>F.C (lpm):</b> <span className="underline ml-1 font-extrabold text-slate-900">{printFichaTarget.fc || "N/A"}</span></div>
                  <div><b>Temp (°C):</b> <span className="underline ml-1 font-extrabold text-slate-900">{printFichaTarget.temp || "N/A"}</span></div>
                  <div><b>Otros datos:</b> <span className="underline ml-1 font-extrabold text-slate-900">{printFichaTarget.dato || "N/A"}</span></div>
                </div>
              </div>

              {/* Anamnesis / Examen Físico details (if any was inputted) */}
              {(printFichaTarget.anamnesis || printFichaTarget.examen) && (
                <div className="grid grid-cols-2 border-b border-black text-xs divide-x divide-black">
                  {printFichaTarget.anamnesis && (
                    <div className="p-3">
                      <div className="font-bold underline mb-1">Anamnesis:</div>
                      <p className="text-slate-900 whitespace-pre-wrap leading-relaxed font-semibold pl-1">{printFichaTarget.anamnesis}</p>
                    </div>
                  )}
                  {printFichaTarget.examen && (
                    <div className="p-3">
                      <div className="font-bold underline mb-1">Examen Físico / Localización de Síntomas:</div>
                      <p className="text-slate-900 whitespace-pre-wrap leading-relaxed font-semibold pl-1">{printFichaTarget.examen}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Impresión Diagnóstica */}
              <div className="border-b border-black p-3 min-h-[100px]">
                <div className="font-bold underline text-[11px] mb-1">Impresión Diagnostica_</div>
                <p className="text-slate-950 whitespace-pre-wrap text-[11px] font-semibold pl-2 leading-relaxed">
                  {printFichaTarget.diagnostico || "-"}
                </p>
              </div>

              {/* Tratamiento Instituido */}
              <div className="border-b border-black p-3 min-h-[100px]">
                <div className="font-bold underline text-[11px] mb-1">Tratamiento Instituido_</div>
                <p className="text-slate-950 whitespace-pre-wrap text-[11px] font-semibold pl-2 leading-relaxed">
                  {printFichaTarget.tratamiento || "-"}
                </p>
                {printFichaTarget.conducta && (
                  <div className="mt-2 pt-2 border-t border-dashed border-slate-200">
                    <b>Conducta / Conducta Médica Adoptada:</b>
                    <p className="text-slate-900 pl-2 mt-0.5 font-semibold text-[11px]">{printFichaTarget.conducta}</p>
                  </div>
                )}
              </div>

              {/* Reposo and Médico Row */}
              <div className="grid grid-cols-12 items-stretch text-xs">
                {/* Reposo Section Column Label */}
                <div className="col-span-2 bg-slate-200 border-r border-black p-2.5 font-bold flex items-center justify-center">
                  Reposo:
                </div>
                
                {/* Reposo SI/NO values */}
                <div className="col-span-3 border-r border-black p-2 flex items-center justify-center gap-4">
                  {(() => {
                    const hasReposo = printFichaTarget.reposo && !["no", "no requiere", "0", "ninguno", "sin", "no se indica"].some(term => printFichaTarget.reposo.toLowerCase().includes(term));
                    return (
                      <>
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className={`w-4 h-4 rounded border border-black flex items-center justify-center text-xs ${hasReposo ? "bg-black text-white" : "bg-white text-transparent"}`}>
                            ✓
                          </span>
                          <span>SI {hasReposo && <span className="text-[10px] text-slate-800 font-extrabold">({printFichaTarget.reposo})</span>}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className={`w-4 h-4 rounded border border-black flex items-center justify-center text-xs ${!hasReposo ? "bg-black text-white" : "bg-white text-transparent"}`}>
                            ✓
                          </span>
                          <span>NO</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
                
                {/* Médico Label Column */}
                <div className="col-span-2 bg-slate-200 border-r border-black p-2.5 font-bold flex items-center justify-center text-center">
                  {isDr ? "MÉDICO:" : "ENFERMERO:"}
                </div>
                
                {/* Médico Value */}
                <div className="col-span-5 p-2 font-black flex items-center text-slate-900 leading-tight">
                  {printFichaTarget.medico ? printFichaTarget.medico.toUpperCase() : "________ MEDICAL STAFF ________"}
                </div>
              </div>

              {/* Custom Signature Line Block Inside the border-box */}
              <div className="flex flex-col items-center text-center pt-24 pb-8 px-4 border-t border-black text-[11px] font-sans">
                <div className="w-64 border-t border-black mb-1"></div>
                <b className="uppercase text-[10px]">
                  {isDr ? "Firma y Sello del Médico" : "Firma y Sello del Enfermero"}
                </b>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Printable Sheet for Bioseguridad Checklists Form */}
      {printBioseguridadTarget && (() => {
        const item = printBioseguridadTarget;
        const totalItems = Object.keys(item.respuestas || {}).length;
        const cumpleCount = Object.values(item.respuestas || {}).filter(v => v === "CUMPLE").length;
        const noCumpleCount = totalItems - cumpleCount;

        return (
          <div className="print-only-wrapper">
            <div className="print-bioseguridad-sheet text-black bg-white p-[2.54cm] font-calibri text-[11pt] space-y-4 max-w-[800px] mx-auto text-justify" style={{ fontFamily: "Calibri, 'Calibri Light', Candara, Segoe, 'Segoe UI', Optima, Arial, sans-serif", lineHeight: "1.15" }}>
              
              {/* Header Box with logo and document metadata matching exactly the reference image */}
              <table className="w-full border-collapse border-2 border-black text-[11pt] mb-4">
                <tbody>
                  <tr>
                    {/* Logo Column */}
                    <td className="border-r-2 border-black p-3 w-[33%] text-center align-middle bg-white">
                      <div className="flex flex-col items-center justify-center">
                        <img 
                          src="/frigochaco_logo.png" 
                          alt="FRIGOCHACO" 
                          className="h-10 object-contain max-w-[150px] mb-1" 
                          referrerPolicy="no-referrer"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                        />
                        <span className="text-[7.5pt] font-extrabold text-black block tracking-tight leading-none uppercase">
                          Coop.Col.Mult. Fernheim Ltda
                        </span>
                      </div>
                    </td>

                    {/* Title Column */}
                    <td className="border-r-2 border-black p-0 w-[45%] text-center align-middle bg-white">
                      <div className="border-b-2 border-black py-2 text-[11pt] font-bold uppercase tracking-wider text-black">
                        FORMULARIO
                      </div>
                      <div className="py-2 text-[12pt] font-bold uppercase tracking-wide px-1 text-black leading-tight">
                        VERIFICACION DE BIOSEGURIDAD
                      </div>
                    </td>

                    {/* Metadata Column */}
                    <td className="p-0 w-[22%] text-[9.5pt] align-middle bg-white">
                      <table className="w-full border-collapse border-none">
                        <tbody>
                          <tr className="border-b-2 border-black">
                            <td className="p-1 pl-2 font-bold border-r-2 border-black w-[45%] text-black">Código</td>
                            <td className="p-1 pl-2 font-normal text-black">FOR-802-04</td>
                          </tr>
                          <tr className="border-b-2 border-black">
                            <td className="p-1 pl-2 font-bold border-r-2 border-black text-black">Revisión</td>
                            <td className="p-1 pl-2 font-normal text-black">02</td>
                          </tr>
                          <tr className="border-b-2 border-black">
                            <td className="p-1 pl-2 font-bold border-r-2 border-black text-black">Vigencia</td>
                            <td className="p-1 pl-2 font-normal text-black">07/01/2026</td>
                          </tr>
                          <tr>
                            <td className="p-1 pl-2 font-bold border-r-2 border-black text-black">Página</td>
                            <td className="p-1 pl-2 font-normal text-black">1 de 1</td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Fecha de Verificación row */}
              <div className="flex justify-start">
                <table className="border-2 border-black border-collapse text-[11pt] font-bold w-[300px]">
                  <tbody>
                    <tr>
                      <td className="border-r-2 border-black p-2 bg-white w-[120px] leading-tight align-middle text-black">
                        Fecha de <br /> Verificación:
                      </td>
                      <td className="p-2 bg-white text-center font-bold text-[12pt] align-middle w-[180px] text-black">
                        {item.fecha.split("-").reverse().join("/")}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Evaluation table matching original layout exactly */}
              <table className="w-full border-2 border-black border-collapse text-[11pt] font-calibri">
                <thead>
                  <tr className="border-b-2 border-black font-bold bg-white text-black text-[11pt]">
                    <th className="p-2 border-r-2 border-black text-center align-middle font-bold w-[80%]">
                      Ítem a evaluar
                    </th>
                    <th className="p-2 border-r-2 border-black text-center align-middle font-bold w-[10%]">
                      Cumple
                    </th>
                    <th className="p-2 text-center align-middle font-bold w-[10%] leading-tight">
                      No<br />Cumple*
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {BIOSEGURIDAD_SECTIONS.map((sec) => (
                    <React.Fragment key={sec.id}>
                      {/* Section Header Row */}
                      <tr className="border-b-2 border-black bg-white">
                        <td colSpan={3} className="p-2 font-bold text-black uppercase border-b-2 border-black text-left">
                          {sec.title}
                        </td>
                      </tr>
                      {/* Items Rows */}
                      {sec.items.map((it) => {
                        const state = item.respuestas[it.id];
                        return (
                          <tr key={it.id} className="border-b border-black last:border-b-2">
                            {/* Item Text */}
                            <td className="p-2 border-r-2 border-black text-left font-normal text-black align-middle text-justify">
                              {it.id.slice(1)}) {it.text}
                            </td>
                            {/* Cumple Checkbox */}
                            <td className="p-2 border-r-2 border-black text-center align-middle text-[12pt] font-bold text-black bg-white">
                              {state === "CUMPLE" ? "✓" : ""}
                            </td>
                            {/* No Cumple Checkbox */}
                            <td className="p-2 text-center align-middle text-[12pt] font-bold text-black bg-white">
                              {state === "NO_CUMPLE" ? "✓" : ""}
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>

              {/* Under-table note */}
              <div className="text-[9.5pt] text-black font-normal leading-relaxed text-justify mt-1">
                *En caso de encontrarse un incumplimiento, se procede a abrir una Solicitud de Acción Correctiva
              </div>

              {/* Observations Box */}
              <div className="text-[11pt] mt-3">
                <div className="font-bold text-black">Observaciones:</div>
                <div className="p-1 min-h-[40px] text-black text-justify leading-relaxed whitespace-pre-wrap">
                  {item.observaciones || "Sin observaciones."}
                </div>
              </div>

              {/* Signature Section */}
              <div className="flex justify-end pt-4 pr-0">
                <table className="border-2 border-black border-collapse w-[300px]">
                  <tbody>
                    <tr style={{ height: "45px" }}>
                      <td className="border-r-2 border-black p-2 font-bold w-[45%] bg-white align-middle text-black text-center">
                        Responsable:
                      </td>
                      <td className="p-2 font-bold text-center w-[55%] align-middle text-black bg-white">
                        {item.responsable || ""}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Reference text at the bottom */}
              <div className="pt-4 text-[10pt] text-black text-left">
                <b>Referencia:</b> MAN-802-02, Manual de Bioseguridad.
              </div>

            </div>
          </div>
        );
      })()}

      {/* Printable Sheet for Management Summary (Weekly/Monthly/Yearly) */}
      {printResumenType && (() => {
        const refDate = new Date(fechaGlobal + 'T12:00:00');
        const refYear = refDate.getFullYear();
        const refMonth = refDate.getMonth();

        const getDaysBetweenDates = (d1: string, d2: string) => {
          if (!d1 || !d2) return 0;
          const t1 = new Date(d1 + 'T12:00:00').getTime();
          const t2 = new Date(d2 + 'T12:00:00').getTime();
          return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
        };

        const isDateInPeriod = (dateStr: string) => {
          if (!dateStr) return false;
          const target = new Date(dateStr + 'T12:00:00');
          const year = target.getFullYear();
          const month = target.getMonth();
          
          if (printResumenType === "anual") {
            return year === refYear;
          } else if (printResumenType === "mensual") {
            return year === refYear && month === refMonth;
          } else {
            const diff = getDaysBetweenDates(dateStr, fechaGlobal);
            return diff >= 0 && diff < 7;
          }
        };

        const months = [
          "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
          "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
        ];
        
        const periodLabel = printResumenType === "anual" 
          ? `AÑO FISCAL ${refYear}` 
          : printResumenType === "mensual" 
            ? `MES DE ${months[refMonth].toUpperCase()} DE ${refYear}` 
            : (() => {
                const startDate = new Date(refDate.getTime() - 6 * 24 * 60 * 60 * 1000);
                const formatDateLabel = (d: Date) => `${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`;
                return `SEMANA DEL ${formatDateLabel(startDate)} AL ${formatDateLabel(refDate)}`;
              })();

        const resumenActs = actividades.filter(a => isDateInPeriod(a.fecha));
        const resumenDesvios = desvios.filter(d => isDateInPeriod(d.fecha));

        const totalActs = resumenActs.length;
        const totalDes = resumenDesvios.length;
        const pendingDes = resumenDesvios.filter(d => d.estado === "Pendiente").length;
        const solvedDes = resumenDesvios.filter(d => d.estado === "Solucionado").length;
        const pctResolved = totalDes > 0 ? Math.round((solvedDes / totalDes) * 105 / 1.05) : 100;
        const displayPctResolved = pctResolved > 100 ? 100 : pctResolved;

        const solvedWithTime = resumenDesvios.filter(d => d.estado === "Solucionado" && d.fechaResolucion);
        const avgDays = solvedWithTime.length > 0 
          ? Math.round(solvedWithTime.reduce((sum, d) => sum + Math.max(0, getDaysBetweenDates(d.fecha, d.fechaResolucion)), 0) / solvedWithTime.length) 
          : 0;

        // Pending sorted by priority (Critical, High, Moderate)
        const pendingDevsList = resumenDesvios
          .filter(d => d.estado === "Pendiente")
          .sort((a, b) => {
            const prioScore = (p: string) => p === "Crítico" ? 3 : p === "Alto" ? 2 : 1;
            return prioScore(b.prioridad) - prioScore(a.prioridad);
          });

        // Solved with delay info
        const delayedDevsList = resumenDesvios
          .filter(d => d.estado === "Solucionado")
          .map(d => {
            const daysTaken = getDaysBetweenDates(d.fecha, d.fechaResolucion);
            let daysLate = 0;
            if (d.fechaLimite && d.fechaResolucion > d.fechaLimite) {
              daysLate = getDaysBetweenDates(d.fechaLimite, d.fechaResolucion);
            }
            return { ...d, daysTaken, daysLate };
          })
          .sort((a, b) => (b.daysLate - a.daysLate) || (b.daysTaken - a.daysTaken));

        return (
          <div className="bg-white text-black p-4 font-sans w-[100%] max-w-[800px] mx-auto print-summary-sheet">
            <div className="border border-black p-0 w-full flex flex-col text-xs">
              {/* Header */}
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-9 p-3 flex items-center gap-3">
                  <div className="text-sm font-black tracking-tight text-white bg-slate-900 px-3 py-1.5 rounded uppercase leading-none border border-black select-none">
                    FRIGOCHACO
                  </div>
                  <div className="flex-1 text-center pr-2">
                    <div className="text-[8px] font-bold tracking-tight text-slate-800 uppercase leading-none">
                      COOPERATIVA COLONIZADORA MULTIACTIVA FERNHEIM LTDA.
                    </div>
                    <div className="text-[9px] font-extrabold text-slate-700 uppercase mt-0.5 tracking-tight leading-none font-sans">
                      DEPARTAMENTO DE SEGURIDAD Y MEDIO AMBIENTE
                    </div>
                    <div className="text-sm font-black text-slate-900 uppercase tracking-widest mt-1.5 underline underline-offset-2">
                      INFORME DE RESUMEN DE GESTIÓN SSO
                    </div>
                  </div>
                </div>
                
                <div className="col-span-3 border-l border-black text-[8px] flex flex-col justify-stretch select-none">
                  <div className="grid grid-cols-12 items-center border-b border-black py-1 px-1 flex-1">
                    <div className="col-span-5 font-bold uppercase text-[7px]">CÓDIGO</div>
                    <div className="col-span-7 font-mono font-bold text-slate-800">: REG-SSO-REP-01</div>
                  </div>
                  <div className="grid grid-cols-12 items-center border-b border-black py-1 px-1 flex-1">
                    <div className="col-span-5 font-bold uppercase text-[7px]">VERSIÓN</div>
                    <div className="col-span-7 font-mono text-slate-800">: 01</div>
                  </div>
                  <div className="grid grid-cols-12 items-center py-1 px-1 flex-1">
                    <div className="col-span-5 font-bold uppercase text-[7px]">IMPRESIÓN</div>
                    <div className="col-span-7 font-mono text-slate-800">: {fechaGlobal}</div>
                  </div>
                </div>
              </div>

              {/* Title / Period Row */}
              <div className="bg-slate-200 border-b border-black p-2 text-center font-black text-xs uppercase text-slate-900">
                RESUMEN DE GESTIÓN DEL DEPARTAMENTO - {periodLabel}
              </div>

              {/* Summary Statistics Table */}
              <div className="p-2 border-b border-black bg-slate-50">
                <b className="text-[10px] font-black underline uppercase block mb-1">1. EVALUACIÓN DE DESEMPEÑO DE GESTIÓN (KPI DEPARTAMENTO SSO)</b>
                <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-semibold">
                  <div className="border border-black p-1 bg-white">
                    <div className="text-[7.5px] text-slate-500 uppercase leading-none font-bold">Actividades Realizadas</div>
                    <div className="text-sm font-black text-black">{totalActs}</div>
                  </div>
                  <div className="border border-black p-1 bg-white">
                    <div className="text-[7.5px] text-slate-500 uppercase leading-none font-bold">Desvíos Detectados</div>
                    <div className="text-sm font-black text-black">{totalDes}</div>
                  </div>
                  <div className="border border-black p-1 bg-white">
                    <div className="text-[7.5px] text-slate-500 uppercase leading-none font-bold">Cierres Efectivos (% KPI)</div>
                    <div className="text-sm font-black text-green-700">{solvedDes} ({displayPctResolved}%)</div>
                  </div>
                  <div className="border border-black p-1 bg-white">
                    <div className="text-[7.5px] text-slate-500 uppercase leading-none font-bold">Latencia promedio</div>
                    <div className="text-sm font-black text-orange-700">{avgDays} días</div>
                  </div>
                </div>
              </div>

              {/* A. Pending Deviations with High Priority / Overdue */}
              <div className="p-2 border-b border-black min-h-[120px]">
                <b className="text-[10px] font-black underline uppercase block mb-1 text-red-850">2. DESVÍOS DE SEGURIDAD ACTUALMENTE PENDIENTES</b>
                {pendingDevsList.length === 0 ? (
                  <p className="text-[10px] text-slate-500 italic py-2 pl-1">No se registran desvíos pendientes de resolución para el período seleccionado. Control estable.</p>
                ) : (
                  <table className="w-full text-[9px] text-left border-collapse border border-black">
                    <thead>
                      <tr className="bg-slate-205 border-b border-black uppercase text-[8px] font-bold divide-x divide-black select-none text-slate-800">
                        <th className="p-1 w-[12%] text-center">Código</th>
                        <th className="p-1 w-[13%]">Sector / Área</th>
                        <th className="p-1 w-[15%]">Clasificación</th>
                        <th className="p-1 w-[12%] text-center">Prioridad</th>
                        <th className="p-1">Descripción de Hallazgo</th>
                        <th className="p-1 w-[18%]">Vencimiento / Plazo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black divide-x divide-black">
                      {pendingDevsList.slice(0, 10).map(d => {
                        const daysPast = getDaysBetweenDates(d.fecha, fechaGlobal);
                        const isOverdue = d.fechaLimite && (fechaGlobal > d.fechaLimite);
                        const daysLate = isOverdue ? getDaysBetweenDates(d.fechaLimite, fechaGlobal) : 0;
                        return (
                          <tr key={d.id} className="divide-x divide-black text-[9px] leading-tight">
                            <td className="p-1 font-bold text-center font-mono">{d.numero}</td>
                            <td className="p-1 font-semibold">{d.area}</td>
                            <td className="p-1">{d.tipo}</td>
                            <td className={`p-1 font-bold text-center text-[8px] uppercase ${d.prioridad === "Crítico" ? "bg-red-100" : d.prioridad === "Alto" ? "bg-amber-100" : ""}`}>{d.prioridad}</td>
                            <td className="p-1">{d.desc}</td>
                            <td className="p-1 font-bold">
                              <div>{daysPast} días abierto</div>
                              {isOverdue ? (
                                <span className="text-red-700 uppercase block font-black text-[7.5px]">⚠️ VENCIDO (+{daysLate} días)</span>
                              ) : (
                                <span className="text-slate-600 block text-[7.5px]">Límite: {d.fechaLimite || "Inmediato"}</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {/* B. Solved or Delayed Cases */}
              <div className="p-2 border-b border-black min-h-[120px]">
                <b className="text-[10px] font-black underline uppercase block mb-1 text-amber-850">3. CASOS HISTÓRICOS DE SEGUIMIENTO POR DEMORA EN RESOLUCIÓN (TARDÍA RESOLUCIÓN)</b>
                {delayedDevsList.filter(d => d.daysLate > 0 || d.daysTaken > 5).length === 0 ? (
                  <p className="text-[10px] text-slate-500 italic py-2 pl-1">No se reportan resoluciones tardías o desvíos solucionados con retraso en el período actual.</p>
                ) : (
                  <table className="w-full text-[9px] text-left border-collapse border border-black">
                    <thead>
                      <tr className="bg-slate-205 border-b border-black uppercase text-[8px] font-bold divide-x divide-black select-none text-slate-800">
                        <th className="p-1 w-[12%] text-center">Código</th>
                        <th className="p-1 w-[13%]">Sector / Área</th>
                        <th className="p-1 w-[15%]">Responsable</th>
                        <th className="p-1 w-[18%]">Plazo Límite vs Cierre</th>
                        <th className="p-1">Procedimiento de Mitigación</th>
                        <th className="p-1 w-[12%] text-center">Latencia</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black">
                      {delayedDevsList.filter(d => d.daysLate > 0 || d.daysTaken > 5).slice(0, 10).map(d => {
                        return (
                          <tr key={d.id} className="divide-x divide-black text-[9px] leading-tight">
                            <td className="p-1 font-bold text-center font-mono">{d.numero}</td>
                            <td className="p-1 font-semibold">{d.area}</td>
                            <td className="p-1">{d.resp}</td>
                            <td className="p-1">Límite: {d.fechaLimite || "Inmediato"}<br/>Cierre: {d.fechaResolucion}</td>
                            <td className="p-1">{d.resolucion}</td>
                            <td className="p-1 text-center font-bold text-slate-900">
                              <div>{d.daysTaken} d.</div>
                              {d.daysLate > 0 && <span className="text-red-700 block text-[7.5px] font-black">({d.daysLate} d. tarde)</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {/* C. Registered Department Activities */}
              <div className="p-2 border-b border-black flex-1 min-h-[140px]">
                <b className="text-[10px] font-black underline uppercase block mb-1">4. CRONOGRAMA DE ACTIVIDADES EJECUTADAS POR EL DEPARTAMENTO</b>
                {resumenActs.length === 0 ? (
                  <p className="text-[10px] text-slate-500 italic py-2 pl-1">No se registraron bitácoras actividades para el departamento SSO en el período evaluado.</p>
                ) : (
                  <table className="w-full text-[9px] text-left border-collapse border border-black">
                    <thead>
                      <tr className="bg-slate-205 border-b border-black uppercase text-[8px] font-bold divide-x divide-black select-none text-slate-800">
                        <th className="p-1 w-[15%] text-center">Fecha / Hora</th>
                        <th className="p-1 w-[20%]">Sector de Gestión</th>
                        <th className="p-1">Actividad / Tareas Realizadas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black">
                      {resumenActs.slice(0, 15).map(a => (
                        <tr key={a.id} className="divide-x divide-black leading-tight">
                          <td className="p-1 text-center font-mono font-semibold">{a.fecha}<br/><span className="text-slate-500 text-[7.5px]">{a.hora}</span></td>
                          <td className="p-1 font-bold">{a.area}</td>
                          <td className="p-1 whitespace-pre-wrap">{a.actividad}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 text-center pt-16 pb-6 px-4 border-t border-black text-[9px] font-sans">
                <div>
                  <div className="w-48 mx-auto border-t border-black mb-1"></div>
                  <b className="uppercase text-[8px] tracking-tight">Firma y Sello Coordinador SSO</b>
                  <p className="text-[7px] text-slate-500 italic mt-0.5 leading-none">Generador del Informe</p>
                </div>
                <div>
                  <div className="w-48 mx-auto border-t border-black mb-1"></div>
                  <b className="uppercase text-[8px] tracking-tight">Firma y Sello Directiva General</b>
                  <p className="text-[7px] text-slate-500 italic mt-0.5 leading-none">Recibido y Conforme</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Printable Sheet for Planificación Mensual y Checklists SSO */}
      {printPlanificacionMonth && (() => {
        const pMonth = printPlanificacionMonth;
        const [pYearStr, pMonthNumStr] = pMonth.includes("-") ? pMonth.split("-") : [pMonth, "01"];
        const monthNames = [
          "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
          "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"
        ];
        const monthIndex = Math.max(0, Math.min(11, parseInt(pMonthNumStr, 10) - 1));
        const monthNameFull = `${monthNames[monthIndex]} DE ${pYearStr}`;

        const itemsForPrint = checklistMensual.filter(item => item.fecha && item.fecha.startsWith(pMonth));

        const totalPlan = itemsForPrint.length;
        const totalRealizados = itemsForPrint.filter(x => x.verificado).length;
        const totalPendientes = totalPlan - totalRealizados;
        const pctCumplimiento = totalPlan > 0 ? Math.round((totalRealizados / totalPlan) * 100) : 0;

        return (
          <div className="bg-white text-black p-4 font-sans text-[11px] leading-tight w-[100%] max-w-[800px] mx-auto print-planificacion-sheet">
            <div className="border border-slate-900 border-2 space-y-0">
              {/* Header Grid */}
              <div className="grid grid-cols-5 border-b border-slate-900 bg-white items-center">
                <div className="col-span-1 p-2 border-r border-slate-900 flex items-center justify-center">
                  <img src="/frigochaco_logo.png" alt="Frigochaco Logo" className="max-h-12 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                </div>
                <div className="col-span-3 p-3 text-center border-r border-slate-900">
                  <div className="font-black text-sm tracking-tight text-slate-900 uppercase">FRIGORÍFICO CONCEPCIÓN S.A. / FRIGOCHACO</div>
                  <div className="font-extrabold text-[11px] text-red-700 uppercase mt-0.5">SISTEMA DE GESTIÓN DE SEGURIDAD Y SALUD OCUPACIONAL (SSO)</div>
                  <div className="font-bold text-[10px] text-slate-800 uppercase mt-0.5">PLAN MENSUAL DE CHECK LIST E INSPECCIONES DE SEGURIDAD</div>
                </div>
                <div className="col-span-1 p-2 text-center text-[9px] font-semibold text-slate-700 space-y-1 bg-slate-50">
                  <div><b>CÓDIGO:</b> REG-SSO-025</div>
                  <div><b>VERSIÓN:</b> 04</div>
                  <div><b>MES:</b> {pMonth}</div>
                  <div><b>EMISIÓN:</b> {formatDisplayDate(getLocalDateString())}</div>
                </div>
              </div>

              {/* Title & Summary Bar */}
              <div className="p-3 bg-slate-100 border-b border-slate-900 flex justify-between items-center font-bold text-xs">
                <div>
                  <span className="text-slate-600 uppercase text-[10px]">Período Evaluado: </span>
                  <span className="text-slate-900 font-extrabold">{monthNameFull}</span>
                </div>
                <div className="flex gap-3 text-[10px] font-extrabold">
                  <span className="px-2 py-0.5 bg-white border border-slate-300 rounded">Total: {totalPlan}</span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded">Realizados: {totalRealizados}</span>
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-900 border border-rose-300 rounded">Pendientes: {totalPendientes}</span>
                  <span className="px-2 py-0.5 bg-red-700 text-white rounded">Cumplimiento: {pctCumplimiento}%</span>
                </div>
              </div>

              {/* Detailed Table */}
              <div className="p-2">
                <table className="w-full border-collapse text-left text-[10px]">
                  <thead>
                    <tr className="bg-slate-200 text-slate-800 font-extrabold border-b border-slate-900 uppercase text-[9px]">
                      <th className="p-1.5 border-r border-slate-900 w-[5%] text-center">N°</th>
                      <th className="p-1.5 border-r border-slate-900 w-[15%]">Fecha Plan.</th>
                      <th className="p-1.5 border-r border-slate-900 w-[22%]">Responsable SSO</th>
                      <th className="p-1.5 border-r border-slate-900 w-[23%]">Área / Sector</th>
                      <th className="p-1.5 border-r border-slate-900 w-[15%] text-center">Estado</th>
                      <th className="p-1.5 w-[20%]">Verificado Por</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemsForPrint.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-500 font-bold">
                          No hay checklists planificados registrados para el mes {monthNameFull}.
                        </td>
                      </tr>
                    ) : (
                      itemsForPrint.map((item, idx) => (
                        <tr key={item.id || idx} className="border-b border-slate-400 font-medium">
                          <td className="p-1.5 border-r border-slate-400 text-center font-bold text-slate-600">{idx + 1}</td>
                          <td className="p-1.5 border-r border-slate-400 font-bold">{formatDisplayDate(item.fecha)}</td>
                          <td className="p-1.5 border-r border-slate-400 font-semibold">{item.responsable}</td>
                          <td className="p-1.5 border-r border-slate-400 font-extrabold text-red-800">{item.area}</td>
                          <td className="p-1.5 border-r border-slate-400 text-center">
                            {item.verificado ? (
                              <span className="font-extrabold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded text-[9px] border border-emerald-300">
                                ✓ REALIZADO
                              </span>
                            ) : (
                              <span className="font-extrabold text-rose-800 bg-rose-100 px-1.5 py-0.5 rounded text-[9px] border border-rose-300">
                                ✗ PENDIENTE
                              </span>
                            )}
                          </td>
                          <td className="p-1.5 text-slate-700">
                            {item.verificado ? (
                              <div>
                                <span className="font-bold">{item.verificadoPor || item.responsable}</span>
                                {item.fechaVerificacion && <div className="text-[8.5px] text-slate-500">{formatDisplayDate(item.fechaVerificacion)}</div>}
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">-</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 text-center pt-12 pb-6 px-4 border-t border-slate-900 text-[9px]">
                <div>
                  <div className="w-48 mx-auto border-t border-slate-900 mb-1"></div>
                  <b className="uppercase text-[8.5px] tracking-tight">Lic. Arnold Martínez / Tec. Jorge Miranda</b>
                  <p className="text-[7.5px] text-slate-600 font-bold uppercase mt-0.5">Responsables de Seguridad y Salud Ocupacional (SSO)</p>
                </div>
                <div>
                  <div className="w-48 mx-auto border-t border-slate-900 mb-1"></div>
                  <b className="uppercase text-[8.5px] tracking-tight">Gerencia / Jefatura de Planta</b>
                  <p className="text-[7.5px] text-slate-600 font-bold uppercase mt-0.5">Frigorífico Concepción - Frigochaco</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      </div>

      {/* 2. Modals/Lightbox/Footer Layout Wrapper */}
      {!showPreviewScreen && (
        <div className="web-layout print:hidden">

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
                <label className="block text-slate-600 font-bold mb-1">Fecha Real de Cierre</label>
                <input 
                  type="date" 
                  value={solvingFecha} 
                  onChange={e => setSolvingFecha(e.target.value)} 
                  className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white font-mono font-bold" 
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Observaciones (Opcional, aparece al imprimir)</label>
                <textarea 
                  value={solvingObs} 
                  onChange={e => setSolvingObs(e.target.value)} 
                  placeholder="Escriba aquí observaciones adicionales para la hoja impresa..." 
                  className="w-full border p-2.5 rounded-lg h-22 focus:ring-2 focus:ring-green-500 outline-none text-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1">
                  <Camera className="w-4 h-4 text-green-600" />
                  Foto Evidencia de Solución (Una o Varias)
                </label>
                
                <div className="flex gap-2 mb-3">
                  {/* Camera Trigger */}
                  <label className="flex-1 border-2 border-dashed border-green-200 hover:border-green-500 bg-green-50/20 hover:bg-green-50/50 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Camera className="w-5 h-5 text-green-600" />
                    <span className="font-bold text-[11px] text-green-800 leading-none">TOMAR FOTO</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setSolvingFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>

                  {/* Standard File Picker */}
                  <label className="flex-1 border-2 border-dashed border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Upload className="w-5 h-5 text-slate-500" />
                    <span className="font-bold text-[11px] text-slate-700 leading-none">SUBIR FILES</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setSolvingFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {getFotosList(solvingFoto).length > 0 && (
                  <div className="border border-green-200 rounded-xl p-2 bg-green-50/40 space-y-2">
                    <div className="flex justify-between items-center border-b border-green-200/50 pb-1">
                      <span className="text-[10px] font-bold text-green-800 uppercase">Soluciones Cargadas ({getFotosList(solvingFoto).length})</span>
                      <button
                        type="button"
                        onClick={() => setSolvingFoto("")}
                        className="text-[9px] text-amber-700 hover:underline font-bold"
                      >
                        Quitar todas
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {getFotosList(solvingFoto).map((fUrl, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border bg-white group shadow-sm">
                          <img src={fUrl} alt={`Solución ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              setSolvingFoto(prev => removeFotoFromField(prev, idx));
                            }}
                            className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 shadow hover:bg-red-700 transition"
                            title="Quitar"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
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

      {/* Choice Modal for Inspección */}
      {showInspeccionChoiceModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative animate-fade-in text-xs">
            <button
              onClick={() => setShowInspeccionChoiceModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center pb-2">
              <span className="p-3 bg-red-50 text-red-650 rounded-full inline-block mb-3">
                <ClipboardCheck className="w-6 h-6" />
              </span>
              <h3 className="font-extrabold text-lg text-slate-800">Registrar Inspección de SSO</h3>
              <p className="text-xs text-slate-400 mt-1">Seleccione el tipo de registro que desea realizar para el sector.</p>
            </div>

            <div className="grid gap-3 pt-2">
              <button
                onClick={() => {
                  setShowInspeccionChoiceModal(false);
                  
                  // Reset form states for checklists
                  setChecklistFecha(fechaGlobal);
                  setChecklistSector("");
                  setChecklistTecnico(usuarioActivo?.nombre || "");
                  setChecklistObservaciones("");
                  setChecklistRespuestas({});
                  setChecklistDesviosAsociados({});
                  setChecklistActiveItemForDesvio(null);
                  
                  setShowChecklistModal(true);
                }}
                className="flex items-center gap-4 border-2 border-slate-100 hover:border-red-600 hover:bg-red-50/20 p-4 rounded-xl text-left transition duration-150 group"
              >
                <span className="p-2.5 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-red-100 group-hover:text-red-700 transition flex-shrink-0">
                  <ClipboardCheck className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-bold text-sm text-slate-800 group-hover:text-red-700 transition">Checklist de Seguridad</div>
                  <div className="text-[11px] text-slate-400">Evaluar varios ítems con SI, NO, N/A y vincular desvíos automáticos.</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowInspeccionChoiceModal(false);
                  setNewDesFecha(fechaGlobal);
                  setNewDesNumero(runGenerarNumeroCorrelativo());
                  setNewDesArea("");
                  setNewDesDesc("");
                  setNewDesResp("");
                  setNewDesRespList([{ nombre: "", tarea: "", fecha: "" }]);
                  setNewDesPrioridad("Moderado");
                  setNewDesRiesgos("");
                  setNewDesSol("");
                  setNewDesObs("");
                  setNewDesFoto("");
                  setEditingDesvioId(null);
                  setShowDesvioModal(true);
                }}
                className="flex items-center gap-4 border-2 border-slate-100 hover:border-red-600 hover:bg-red-50/20 p-4 rounded-xl text-left transition duration-150 group"
              >
                <span className="p-2.5 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-red-100 group-hover:text-red-700 transition flex-shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-bold text-sm text-slate-800 group-hover:text-red-700 transition">Desvío de Seguridad</div>
                  <div className="text-[11px] text-slate-400">Levantar un desvío o condición/acto inseguro directamente de forma independiente.</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowInspeccionChoiceModal(false);
                  setAmbulanciaFecha(fechaGlobal);
                  setAmbulanciaTurno("Mañana");
                  setAmbulanciaVehiculo("Ambulancia");
                  setAmbulanciaChapa("AAUD 717");
                  setAmbulanciaHabilitacionAlDia("SI");
                  setAmbulanciaFechaVencimientoHabilitacion("2026-12-31");
                  setAmbulanciaKilometraje("");
                  setAmbulanciaCombustible("FULL");
                  setAmbulanciaLuces({
                    baja: false,
                    alta: false,
                    buscahuella: false,
                    stop: false,
                    cabinaFrontal: false,
                    cabinaPosterior: false,
                    barraFrontal: false,
                    barraPosterior: false,
                    sirenaVolumen: false,
                    sirenaSonido: false
                  });
                  setAmbulanciaAire({
                    frontal: false,
                    cabinaPosterior: false,
                    extractor: false
                  });
                  setAmbulanciaRadio("");
                  setAmbulanciaNeumaticos("");
                  setAmbulanciaObservaciones("");
                  setAmbulanciaDetallesObservados("");
                  setAmbulanciaResponsable(usuarioActivo?.nombre || "");
                  setShowAmbulanciaModal(true);
                }}
                className="flex items-center gap-4 border-2 border-slate-100 hover:border-red-600 hover:bg-red-50/20 p-4 rounded-xl text-left transition duration-150 group"
              >
                <span className="p-2.5 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-red-100 group-hover:text-red-700 transition flex-shrink-0 text-xl flex items-center justify-center">
                  🚑
                </span>
                <div>
                  <div className="font-bold text-sm text-slate-800 group-hover:text-red-700 transition">Control de Ambulancia (REG-SSO-017)</div>
                  <div className="text-[11px] text-slate-400">Registrar/Prellenar el control periódico y estado general de la ambulancia.</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verificación de Bioseguridad (FOR-802-04) Modal */}
      {showBioseguridadModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-600 my-8 max-h-[90vh] flex flex-col text-xs">
            <div className="flex justify-between items-start border-b pb-3 flex-shrink-0">
              <div>
                <h3 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
                  🛡️ {bioseguridadEditItem ? "Editar" : "Nueva"} Verificación de Bioseguridad (FOR-802-04)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Complete los puntos de evaluación de bioseguridad en el laboratorio.</p>
              </div>
              <button
                onClick={() => {
                  triggerConfirm(
                    "Salir",
                    "¿Seguro que desea salir? Se perderán los datos no guardados.",
                    () => {
                      setShowBioseguridadModal(false);
                      setBioseguridadEditItem(null);
                    }
                  );
                }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBioseguridad} className="space-y-4 flex-1 overflow-y-auto pr-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
                <div>
                  <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[10px]">Fecha de Verificación</label>
                  <input
                    type="date"
                    required
                    value={bioFecha}
                    onChange={e => setBioFecha(e.target.value)}
                    className="w-full border p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[10px]">Responsable</label>
                  <input
                    type="text"
                    required
                    placeholder="Ingrese el responsable de la verificación"
                    value={bioResponsable}
                    onChange={e => setBioResponsable(e.target.value)}
                    className="w-full border p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>
              </div>

              {/* Items List grouped by sections */}
              <div className="space-y-5">
                {BIOSEGURIDAD_SECTIONS.map((sec) => (
                  <div key={sec.id} className="space-y-2">
                    <h4 className="font-black text-slate-750 border-b pb-1 text-xs uppercase tracking-wider">
                      {sec.title}
                    </h4>
                    <div className="space-y-2.5">
                      {sec.items.map((it) => {
                        const currentVal = bioRespuestas[it.id];
                        return (
                          <div key={it.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition gap-3">
                            <div className="flex-1 space-y-0.5">
                              <span className="text-[10px] uppercase font-black text-slate-400 block tracking-wider">
                                {it.id}
                              </span>
                              <p className="text-slate-700 text-xs font-semibold leading-relaxed">
                                {it.text}
                              </p>
                            </div>

                            {/* Large, tap-friendly touch buttons */}
                            <div className="flex gap-1.5 w-full sm:w-auto">
                              <button
                                type="button"
                                onClick={() => {
                                  setBioRespuestas(prev => ({ ...prev, [it.id]: "CUMPLE" }));
                                }}
                                className={`flex-1 sm:flex-initial py-2 px-3.5 rounded-lg font-bold border transition text-center whitespace-nowrap text-xs ${
                                  currentVal === "CUMPLE"
                                    ? "bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-100"
                                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                Cumple
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setBioRespuestas(prev => ({ ...prev, [it.id]: "NO_CUMPLE" }));
                                }}
                                className={`flex-1 sm:flex-initial py-2 px-3.5 rounded-lg font-bold border transition text-center whitespace-nowrap text-xs ${
                                  currentVal === "NO_CUMPLE"
                                    ? "bg-rose-500 border-rose-500 text-white shadow-sm shadow-rose-100"
                                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                No Cumple
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Text Area for Observations */}
              <div className="space-y-1">
                <label className="block text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                  Observaciones adicionales
                </label>
                <textarea
                  placeholder="Escriba comentarios, hallazgos, desvíos o acciones correctivas aplicadas..."
                  rows={3}
                  value={bioObservaciones}
                  onChange={e => setBioObservaciones(e.target.value)}
                  className="w-full border p-2.5 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-red-500 text-xs leading-relaxed"
                />
              </div>

              {/* Submit / Cancel Buttons */}
              <div className="flex gap-2.5 pt-3 border-t flex-shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setShowBioseguridadModal(false);
                    setBioseguridadEditItem(null);
                  }}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition text-xs shadow-md shadow-red-150"
                >
                  Guardar Registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Checklist de Seguridad Form Modal */}
      {showChecklistModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-600 my-8 max-h-[90vh] flex flex-col text-xs">
            <div className="flex justify-between items-start border-b pb-3 flex-shrink-0">
              <div>
                <h3 className="font-extrabold text-lg text-slate-850">Checklist de Seguridad - Inspección General</h3>
                <p className="text-xs text-slate-400 mt-0.5">Evalúe los ítems de seguridad y genere desvíos para los puntos reprobados.</p>
              </div>
              <button
                onClick={() => {
                  triggerConfirm(
                    "Salir",
                    "¿Seguro que desea salir? Se perderán los datos no guardados.",
                    () => {
                      setShowChecklistModal(false);
                    }
                  );
                }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveChecklist} className="space-y-4 flex-1 overflow-y-auto pr-2">
              {/* Header Fields */}
              <div className="grid md:grid-cols-3 gap-4 bg-slate-50/75 p-4 rounded-xl border border-slate-100">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Fecha de Inspección</label>
                  <input
                    type="date"
                    required
                    value={checklistFecha}
                    onChange={e => setChecklistFecha(e.target.value)}
                    className="w-full border p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Sector / Área Evaluada</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Despostada, Corrales, Calderas..."
                    value={checklistSector}
                    onChange={e => setChecklistSector(e.target.value)}
                    className="w-full border p-2 rounded-lg bg-white placeholder-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Técnico Inspector</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Lic. Arnold Martinez"
                    value={checklistTecnico}
                    onChange={e => setChecklistTecnico(e.target.value)}
                    className="w-full border p-2 rounded-lg bg-white placeholder-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>
              </div>

              {/* Selector de Tipo de Inspección */}
              <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-3">
                <label className="block text-slate-700 font-bold mb-1">Tipo de Checklist / Inspección</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setChecklistTipoInspeccion("produccion");
                      setChecklistRespuestas({});
                    }}
                    className={`py-3 px-4 rounded-xl font-bold border transition flex flex-col items-center justify-center text-center gap-1 ${
                      checklistTipoInspeccion === "produccion"
                        ? "bg-red-50 text-red-700 border-red-500 shadow-sm"
                        : "bg-white hover:bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    <span className="text-sm">🏭 Trabajo de Producción</span>
                    <span className="text-[10px] font-normal text-slate-450">Inspección general de la planta y sectores operativos</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChecklistTipoInspeccion("externo");
                      setChecklistRespuestas({});
                    }}
                    className={`py-3 px-4 rounded-xl font-bold border transition flex flex-col items-center justify-center text-center gap-1 ${
                      checklistTipoInspeccion === "externo"
                        ? "bg-red-50 text-red-700 border-red-500 shadow-sm"
                        : "bg-white hover:bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    <span className="text-sm">🚧 Trabajo Externo / Fuera de Producción</span>
                    <span className="text-[10px] font-normal text-slate-450">Mantenimiento, altura, excavaciones, trabajos eléctricos, etc.</span>
                  </button>
                </div>

                {checklistTipoInspeccion === "externo" && (
                  <div className="pt-2 animate-fade-in">
                    <label className="block text-slate-700 font-bold mb-1">Tipo de Trabajo a Evaluar</label>
                    <select
                      value={checklistTipoTrabajoExterno}
                      onChange={e => {
                        setChecklistTipoTrabajoExterno(e.target.value);
                        setChecklistRespuestas({});
                      }}
                      className="w-full border p-2.5 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-red-500 font-bold text-slate-700"
                    >
                      <option value="Construcción">🔨 Construcción</option>
                      <option value="Mantenimiento">🔧 Mantenimiento</option>
                      <option value="Reparación">⚙️ Reparación</option>
                      <option value="Montaje">🏗️ Montaje</option>
                      <option value="Excavación">⛏️ Excavación</option>
                      <option value="Trabajo en altura">🪜 Trabajo en altura</option>
                      <option value="Trabajo eléctrico">⚡ Trabajo eléctrico</option>
                      <option value="Otro">📝 Otro</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Checklist Items list grouped by categories */}
              <div className="space-y-6 pt-2">
                {(() => {
                  const isExterno = checklistTipoInspeccion === "externo";
                  const cats = isExterno
                    ? TRABAJO_EXTERNO_MASTER_CATEGORIES
                    : CHECKLIST_CATEGORIES;

                  return cats.map(cat => (
                    <div key={cat.title} className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                      <div className="bg-slate-800 text-white font-extrabold px-4 py-2.5 text-[11px] uppercase tracking-wide flex justify-between items-center">
                        <span>{cat.title}</span>
                        {isExterno && (
                          <span className="text-[9px] bg-amber-500 text-slate-900 px-2 py-0.5 rounded-full font-black uppercase">
                            Marcar ítems a evaluar
                          </span>
                        )}
                      </div>
                      <div className="divide-y divide-slate-100">
                        {cat.items.map(item => {
                          const currentResp = checklistRespuestas[item.key] || "";
                          const vinculatedDesvio = checklistDesviosAsociados[item.key];
                          // For external, items start excluded (unanswered). In production, they are shown active.
                          const isIncluded = !isExterno || currentResp !== "";

                          return (
                            <div
                              key={item.key}
                              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-150 ${
                                isIncluded ? "bg-white" : "bg-slate-50/50 opacity-60"
                              }`}
                            >
                              <div className="flex items-center gap-3 max-w-md">
                                {isExterno && (
                                  <input
                                    type="checkbox"
                                    checked={isIncluded}
                                    onChange={e => {
                                      if (e.target.checked) {
                                        setChecklistRespuestas(prev => ({
                                          ...prev,
                                          [item.key]: "SI"
                                        }));
                                      } else {
                                        setChecklistRespuestas(prev => {
                                          const copy = { ...prev };
                                          delete copy[item.key];
                                          return copy;
                                        });
                                        setChecklistDesviosAsociados(prev => {
                                          const copy = { ...prev };
                                          delete copy[item.key];
                                          return copy;
                                        });
                                      }
                                    }}
                                    className="w-4 h-4 text-red-650 border-slate-300 rounded focus:ring-red-500 cursor-pointer"
                                  />
                                )}
                                <span className={`text-xs ${isIncluded ? "text-slate-800 font-bold" : "text-slate-400 font-medium"}`}>
                                  {item.text}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {/* Option Selectors */}
                                <div className="flex border rounded-lg p-0.5 bg-slate-100 font-bold text-xs select-none">
                                  {(["SI", "NO", "N/A"] as const).map(opt => {
                                    let btnColor = "text-slate-500 hover:text-slate-800";
                                    if (currentResp === opt) {
                                      if (opt === "SI") btnColor = "bg-green-600 text-white shadow";
                                      if (opt === "NO") btnColor = "bg-red-650 text-white shadow";
                                      if (opt === "N/A") btnColor = "bg-slate-500 text-white shadow";
                                    }
                                    return (
                                      <button
                                        key={opt}
                                        type="button"
                                        onClick={() => {
                                          setChecklistRespuestas(prev => ({
                                            ...prev,
                                            [item.key]: opt
                                          }));
                                        }}
                                        className={`px-3 py-1 rounded-md text-[10px] uppercase font-bold transition duration-100 ${btnColor}`}
                                      >
                                        {opt}
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Vinculation flow: always available */}
                                <div className="flex items-center gap-1.5 min-w-[150px] justify-end">
                                  {vinculatedDesvio ? (
                                    <span className="bg-green-50 text-green-700 border border-green-200 rounded px-2.5 py-0.5 text-[9px] font-mono font-black flex items-center gap-1">
                                      ✅ Vinculado: {vinculatedDesvio}
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={!isIncluded}
                                      onClick={() => {
                                        // Open Desvio registration modal prefilled with this item data!
                                        setChecklistActiveItemForDesvio(item.key);
                                        setNewDesFecha(checklistFecha);
                                        setNewDesNumero(runGenerarNumeroCorrelativo());
                                        setNewDesArea(checklistSector || "General");
                                        setNewDesDesc(`FALTA DETECTADA EN CHECKLIST SSO (${isExterno ? "TRABAJO EXTERNO - " + checklistTipoTrabajoExterno : "PRODUCCIÓN"}): Sector ${checklistSector || "General"}. Requisito: ${item.text}`);
                                        setNewDesResp("");
                                        setNewDesRespList([{ nombre: "", tarea: "", fecha: "" }]);
                                        setNewDesPrioridad("Moderado");
                                        setNewDesRiesgos("Potencial riesgo de accidente laboral / incumplimiento de estándares.");
                                        setNewDesSol("Corregir inmediatamente la falta detectada y asegurar el cumplimiento.");
                                        setNewDesObs("Generado automáticamente desde Checklist Inspección.");
                                        setNewDesFoto("");
                                        setEditingDesvioId(null);
                                        setShowDesvioModal(true);
                                      }}
                                      className={`py-1 px-2.5 rounded-lg text-[10px] border font-extrabold flex items-center gap-1 transition shadow-xs ${
                                        isIncluded
                                          ? "bg-red-50 hover:bg-red-100 text-red-650 border-red-200"
                                          : "bg-slate-50 text-slate-350 border-slate-100 cursor-not-allowed"
                                      }`}
                                    >
                                      <AlertTriangle className="w-3 h-3" /> Levantar Desvío
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ));
                })()}
              </div>

              {/* General Observations */}
              <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl space-y-1.5">
                <label className="block text-slate-700 font-bold">Observaciones Generales de la Inspección / Recomendaciones</label>
                <textarea
                  value={checklistObservaciones}
                  onChange={e => setChecklistObservaciones(e.target.value)}
                  placeholder="Ej. Se detectaron 2 desvíos los cuales ya fueron comunicados a los encargados para su pronta corrección..."
                  className="w-full border p-2.5 rounded-lg bg-white h-24 text-xs focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              {/* Checklist Evidencia Fotográfica (Completa automáticamente la Actividad Diaria) */}
              <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl space-y-3">
                <label className="block text-slate-700 font-bold flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-red-600" />
                  Agregar Foto de Evidencia para Actividad Diaria
                </label>
                <p className="text-[10px] text-slate-500 leading-relaxed -mt-1.5">
                  📸 <strong>Completa automáticamente la Actividad Diaria:</strong> Al adjuntar una o más fotos aquí, se generará de manera automática un registro de Actividad Diaria en la Bitácora de Actividades con esta evidencia.
                </p>

                <div className="flex gap-3 mb-3">
                  {/* Camera Trigger */}
                  <label className="flex-1 border-2 border-dashed border-red-200 hover:border-red-500 bg-red-50/20 hover:bg-red-50/50 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Camera className="w-5 h-5 text-red-600 animate-pulse" />
                    <span className="font-extrabold text-[9px] text-red-700 text-center uppercase leading-tight">TOMAR CON CÁMARA</span>
                    <span className="text-[8px] text-slate-400">Captura directa</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setChecklistFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>

                  {/* Standard File Picker */}
                  <label className="flex-1 border-2 border-dashed border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Upload className="w-5 h-5 text-slate-500" />
                    <span className="font-extrabold text-[9px] text-slate-700 text-center uppercase leading-tight">SUBIR ARCHIVOS</span>
                    <span className="text-[8px] text-slate-400">Seleccionar fotos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setChecklistFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {getFotosList(checklistFoto).length > 0 && (
                  <div className="border rounded-xl p-3 bg-white space-y-2">
                    <div className="flex justify-between items-center border-b pb-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Imágenes de la Inspección ({getFotosList(checklistFoto).length})</span>
                      <button
                        type="button"
                        onClick={() => setChecklistFoto("")}
                        className="text-[9px] text-red-600 hover:underline font-bold"
                      >
                        Quitar todas
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {getFotosList(checklistFoto).map((fUrl, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border bg-white group shadow-sm">
                          <img src={fUrl} alt={`Inspeccion ${idx}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              setChecklistFoto(prev => removeFotoFromField(prev, idx));
                            }}
                            className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 shadow hover:bg-red-700 transition"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Form Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition active:scale-95"
                >
                  Finalizar y Guardar Inspección
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerConfirm(
                      "Descartar",
                      "¿Desea descartar la inspección?",
                      () => {
                        setShowChecklistModal(false);
                      }
                    );
                  }}
                  className="flex-1 py-3 border border-slate-200 text-slate-500 hover:bg-slate-50 font-bold text-xs uppercase tracking-wider rounded-xl text-center transition"
                >
                  Descartar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Checklist Details Modal */}
      {showViewChecklistModal && selectedChecklistForView && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto mt-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl border-t-8 border-slate-800 my-8 max-h-[90vh] flex flex-col text-xs">
            <div className="flex justify-between items-start border-b pb-3 flex-shrink-0">
              <div>
                <h3 className="font-extrabold text-lg text-slate-800">Detalle de Inspección General</h3>
                <p className="text-xs text-slate-400 mt-0.5">Informe con el estado de ítems evaluados por el técnico detector.</p>
              </div>
              <button
                onClick={() => setShowViewChecklistModal(false)}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Readonly Content */}
            <div className="space-y-4 flex-1 overflow-y-auto pr-2">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50/75 p-4 rounded-xl border border-slate-100">
                <div>
                  <span className="block text-slate-400 text-[10px] uppercase font-bold">Fecha</span>
                  <span className="text-slate-800 font-bold">{selectedChecklistForView.fecha}</span>
                </div>
                <div>
                  <span className="block text-slate-400 text-[10px] uppercase font-bold">Sector / Área</span>
                  <span className="text-slate-850 font-bold">{selectedChecklistForView.sector}</span>
                </div>
                <div>
                  <span className="block text-slate-400 text-[10px] uppercase font-bold">Técnico Inspector</span>
                  <span className="text-slate-850 font-bold">{selectedChecklistForView.tecnico}</span>
                </div>
                <div>
                  <span className="block text-slate-400 text-[10px] uppercase font-bold">Resultados</span>
                  <div className="flex gap-1.5 font-bold text-[10px] mt-0.5">
                    <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded">
                      SI: {Object.values(selectedChecklistForView.respuestas).filter(v => v === "SI").length}
                    </span>
                    <span className="bg-red-100 text-red-800 px-1.5 py-0.5 rounded">
                      NO: {Object.values(selectedChecklistForView.respuestas).filter(v => v === "NO").length}
                    </span>
                    <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                      N/A: {Object.values(selectedChecklistForView.respuestas).filter(v => v === "N/A").length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Item status display grouped by categories */}
              <div className="space-y-6 pt-2">
                {(() => {
                  const isExterno = selectedChecklistForView.tipoInspeccion === "externo";
                  const cats = isExterno
                    ? TRABAJO_EXTERNO_MASTER_CATEGORIES
                    : CHECKLIST_CATEGORIES;

                  return cats.map(cat => {
                    // Filter items to show only those that have an answer (were marked/included)
                    const markedItems = isExterno
                      ? cat.items.filter(item => selectedChecklistForView.respuestas[item.key] !== undefined)
                      : cat.items;

                    // If a category has no marked items in external mode, don't show the category at all
                    if (markedItems.length === 0) return null;

                    return (
                      <div key={cat.title} className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                        <div className="bg-slate-800 text-white font-extrabold px-4 py-2 text-[10px] uppercase tracking-wide">
                          {cat.title}
                        </div>
                        <div className="divide-y divide-slate-100">
                          {markedItems.map(item => {
                            const currentResp = selectedChecklistForView.respuestas[item.key] || "No evaluado";
                            const vinculatedDesvio = selectedChecklistForView.desviosAsociados?.[item.key];

                            let badgeColor = "bg-slate-400 text-white";
                            if (currentResp === "SI") badgeColor = "bg-green-600 text-white";
                            if (currentResp === "NO") badgeColor = "bg-red-650 text-white";
                            if (currentResp === "N/A") badgeColor = "bg-slate-500 text-white";

                            return (
                              <div key={item.key} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white transition">
                                <span className="text-slate-700 font-medium text-xs max-w-lg">
                                  {item.text}
                                </span>

                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`px-3 py-1 text-[10px] font-bold rounded-lg ${badgeColor}`}>
                                    {currentResp}
                                  </span>

                                  {vinculatedDesvio ? (
                                    <span className="bg-red-50 text-red-700 border border-red-200 rounded-full px-2.5 py-1 text-[10px] font-mono font-black shadow-xs">
                                      🔗 Desvío: {vinculatedDesvio}
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={currentResp === "No evaluado"}
                                      onClick={() => {
                                        // Set the active viewing checklist context
                                        setViewChecklistActiveItemForDesvio({
                                          inspectionId: selectedChecklistForView.id,
                                          itemKey: item.key
                                        });
                                        setNewDesFecha(selectedChecklistForView.fecha);
                                        setNewDesNumero(runGenerarNumeroCorrelativo());
                                        setNewDesArea(selectedChecklistForView.sector || "General");
                                        setNewDesDesc(`FALTA DETECTADA EN CHECKLIST SSO (${isExterno ? "TRABAJO EXTERNO - " + selectedChecklistForView.tipoTrabajoExterno : "PRODUCCIÓN"}): Sector ${selectedChecklistForView.sector || "General"}. Requisito: ${item.text}`);
                                        setNewDesResp("");
                                        setNewDesRespList([{ nombre: "", tarea: "", fecha: "" }]);
                                        setNewDesPrioridad("Moderado");
                                        setNewDesRiesgos("Potencial riesgo de accidente laboral / incumplimiento de estándares.");
                                        setNewDesSol("Corregir inmediatamente la falta detectada y asegurar el cumplimiento.");
                                        setNewDesObs("Generado automáticamente desde Checklist Inspección Guardada.");
                                        setNewDesFoto("");
                                        setEditingDesvioId(null);
                                        setShowDesvioModal(true);
                                      }}
                                      className={`py-1 px-2.5 rounded-lg text-[10px] font-extrabold flex items-center gap-1 transition shadow-xs ${
                                        currentResp === "No evaluado"
                                          ? "bg-slate-50 text-slate-350 border-slate-100 cursor-not-allowed"
                                          : "text-red-650 bg-red-50 hover:bg-red-100 border border-red-200"
                                      }`}
                                    >
                                      <AlertTriangle className="w-3 h-3 text-red-650" /> Levantar Desvío
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              {selectedChecklistForView.observaciones && (
                <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl whitespace-pre-wrap">
                  <span className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Observaciones Generales</span>
                  <p className="text-slate-700 text-xs italic font-semibold">
                    &ldquo;{selectedChecklistForView.observaciones}&rdquo;
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  handleImprimirChecklist(selectedChecklistForView);
                }}
                className="flex-1 py-2.5 bg-red-650 hover:bg-red-700 text-white font-bold rounded-lg transition"
              >
                🖨️ Imprimir Inspección
              </button>
              <button
                type="button"
                onClick={() => setShowViewChecklistModal(false)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-lg font-bold hover:bg-slate-50 transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ambulance Control Register Form Modal (REG-SSO-017) */}
      {showAmbulanciaModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 space-y-4 shadow-2xl border-t-8 border-red-650 my-8 max-h-[90vh] flex flex-col text-xs leading-relaxed text-slate-800">
            <div className="flex justify-between items-start border-b pb-3 flex-shrink-0">
              <div className="flex items-center gap-3">
                <span className="p-2.5 bg-red-55 text-red-650 rounded-xl text-xl">🚑</span>
                <div>
                  <h3 className="font-extrabold text-base text-slate-850">Control de Ambulancia - REG-SSO-017</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Frigorífico Frigochaco | Departamento de Seguridad Industrial y Salud Ocupacional</p>
                </div>
              </div>
              <button
                onClick={() => {
                  triggerConfirm(
                    "Salir",
                    "¿Seguro que desea salir? Se perderán los datos del control.",
                    () => {
                      setShowAmbulanciaModal(false);
                    }
                  );
                }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAmbulancia} className="space-y-5 flex-1 overflow-y-auto pr-2">
              
              {/* Header Details Table Layout matching PDF */}
              <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-650 font-bold mb-1">Fecha de Registro</label>
                  <input
                    type="date"
                    required
                    value={ambulanciaFecha}
                    onChange={e => setAmbulanciaFecha(e.target.value)}
                    className="w-full border p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-red-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-slate-650 font-bold mb-1">Turno</label>
                  <select
                    value={ambulanciaTurno}
                    onChange={e => setAmbulanciaTurno(e.target.value)}
                    className="w-full border p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-red-500 font-semibold"
                  >
                    <option value="Mañana">Mañana</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noche">Noche</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-650 font-bold mb-1">Vehículo</label>
                  <input
                    type="text"
                    readOnly
                    value={ambulanciaVehiculo}
                    className="w-full border p-2 rounded-lg bg-slate-100 text-slate-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-650 font-bold mb-1">Chapa Nº</label>
                  <input
                    type="text"
                    readOnly
                    value={ambulanciaChapa}
                    className="w-full border p-2 rounded-lg bg-slate-100 text-slate-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-650 font-bold mb-1">Habilitación al Día</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAmbulanciaHabilitacionAlDia("SI")}
                      className={`flex-1 py-2 rounded-lg font-black transition border ${ambulanciaHabilitacionAlDia === "SI" ? "bg-green-600 text-white border-green-600 shadow-sm" : "bg-white hover:bg-slate-100 text-slate-600 border-slate-200"}`}
                    >
                      SI
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmbulanciaHabilitacionAlDia("NO")}
                      className={`flex-1 py-2 rounded-lg font-black transition border ${ambulanciaHabilitacionAlDia === "NO" ? "bg-red-600 text-white border-red-600 shadow-sm" : "bg-white hover:bg-slate-100 text-slate-600 border-slate-200"}`}
                    >
                      NO
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-slate-650 font-bold mb-1">Vencimiento de Habilitación</label>
                  <input
                    type="date"
                    required
                    value={ambulanciaFechaVencimientoHabilitacion}
                    onChange={e => setAmbulanciaFechaVencimientoHabilitacion(e.target.value)}
                    className="w-full border p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>
              </div>

              {/* Reference Views / High-End Interactive Visual Guidance Helper */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                <span className="block text-slate-700 font-extrabold uppercase text-[10px] tracking-wider mb-2.5">Esquema de Inspección de Unidad (Vistas Ilustrativas H1)</span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="bg-white border p-3 rounded-lg flex flex-col items-center shadow-xs">
                    <svg viewBox="0 0 120 50" className="w-full h-auto max-h-[64px]">
                      <ellipse cx="28" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                      <ellipse cx="92" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                      {/* Base Body Shell (white) */}
                      <path d="M 12 37 h 12 L 25 35 h 11 l 1 2 h 51 l 1 -2 h 11 l 1 2 h 10 V 17 c 0 -2 -1 -3 -3 -3 H 55 L 43 14 L 24 16 L 13 28 c -1 1 -1 3 -1 4 z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round"/>
                      {/* Green horizontal stripe */}
                      <rect x="12" y="29.5" width="97.5" height="2" fill="#10b981"/>
                      {/* Green cross on sliding door */}
                      <path d="M 54 22 h 4 v -3 h 2 v 3 h 4 v 2 h -4 v 3 h -2 v -3 h -4 z" fill="#10b981"/>
                      {/* Front wrap-around headlight */}
                      <path d="M 12 32 c 0 -2 2 -4 5 -4 c 1 1 0 3 -5 4 z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.5"/>
                      {/* Rear wrap-around taillight */}
                      <path d="M 111 25 c 0 -1 1 2 1 8 h -1 z" fill="#ef4444" stroke="#b91c1c" strokeWidth="0.5"/>
                      {/* Windows (with realistic dark glass tint) */}
                      <path d="M 26 17 L 39 17 V 25 H 22 H 18 L 26 17 Z" fill="#1e293b" opacity="0.85"/>
                      <rect x="42" y="17" width="28" height="8" rx="1" fill="#1e293b" opacity="0.85"/>
                      <path d="M 73 17 H 105 c 1 0 2 1 2 2 v 6 H 73 Z" fill="#1e293b" opacity="0.85"/>
                      {/* Panel dividing lines */}
                      <path d="M 40 15 v 20.5" stroke="#94a3b8" strokeWidth="0.8" />
                      <path d="M 71 15 v 19" stroke="#94a3b8" strokeWidth="0.8" />
                      {/* Green siren bar over front cabin (from the photo) */}
                      <rect x="43" y="10" width="10" height="3.5" rx="1" fill="#10b981" stroke="#047857" strokeWidth="0.5"/>
                      <rect x="47" y="13.5" width="2" height="1" fill="#475569" stroke="none"/>
                      {/* Orange warning beacon over rear spoiler */}
                      <rect x="105" y="12" width="2.5" height="2" rx="0.5" fill="#f59e0b" stroke="#d97706" strokeWidth="0.4"/>
                      {/* Highly realistic 6-spoke alloy wheels (as on the vehicle) */}
                      <circle cx="28" cy="37" r="6" fill="#1e293b"/>
                      <circle cx="28" cy="37" r="3.7" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5"/>
                      <circle cx="28" cy="37" r="1.1" fill="#94a3b8"/>
                      <line x1="28" y1="33.3" x2="28" y2="40.7" stroke="#475569" strokeWidth="0.6"/>
                      <line x1="24.8" y1="35.15" x2="31.2" y2="38.85" stroke="#475569" strokeWidth="0.6"/>
                      <line x1="24.8" y1="38.85" x2="31.2" y2="35.15" stroke="#475569" strokeWidth="0.6"/>
                      
                      <circle cx="92" cy="37" r="6" fill="#1e293b"/>
                      <circle cx="92" cy="37" r="3.7" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5"/>
                      <circle cx="92" cy="37" r="1.1" fill="#94a3b8"/>
                      <line x1="92" y1="33.3" x2="92" y2="40.7" stroke="#475569" strokeWidth="0.6"/>
                      <line x1="88.8" y1="35.15" x2="95.2" y2="38.85" stroke="#475569" strokeWidth="0.6"/>
                      <line x1="88.8" y1="38.85" x2="95.2" y2="35.15" stroke="#475569" strokeWidth="0.6"/>
                    </svg>
                    <span className="text-[10px] font-bold text-slate-600 mt-2">Lateral Izquierdo</span>
                  </div>
                  
                  <div className="bg-white border p-3 rounded-lg flex flex-col items-center shadow-xs">
                    <svg viewBox="0 0 60 50" className="w-full h-auto max-h-[64px]">
                      <ellipse cx="30" cy="44" rx="20" ry="1.5" fill="#cbd5e1"/>
                      <rect x="15" y="40" width="4" height="4" fill="#1e293b" rx="1"/>
                      <rect x="41" y="40" width="4" height="4" fill="#1e293b" rx="1"/>
                      {/* Mirrors */}
                      <path d="M 12 21 c -2 0 -3 2 -2 4 l 2 2 h 2 z" fill="#1e293b"/>
                      <path d="M 48 21 c 2 0 3 2 2 4 l -2 2 h -2 z" fill="#1e293b"/>
                      {/* Body and rounded nose */}
                      <path d="M 14 43 L 13 23 c 0 -3 2 -5 5 -5 h 24 c 3 0 5 2 5 5 l -1 20 z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round"/>
                      {/* Windshield */}
                      <path d="M 17 20 h 26 L 41 28 H 19 Z" fill="#1e293b" opacity="0.85" stroke="#1e293b" strokeWidth="0.5"/>
                      <rect x="29" y="20.5" width="2" height="1" fill="#cbd5e1"/>
                      <line x1="30" y1="20" x2="30" y2="20.5" stroke="#cbd5e1" strokeWidth="0.5"/>
                      {/* Curved green stripe on hood (from the photo!) */}
                      <path d="M 17 28.5 c 5 1.5 21 1.5 26 0" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round"/>
                      {/* Green cross on hood */}
                      <path d="M 28.5 29 h 3 v -1.2 h 1.2 v 1.2 h 3 v 1.2 h -3 v 1.2 h -1.2 v -1.2 h -3 z" fill="#10b981"/>
                      {/* Grille with realistic slats and silver Hyundai oval logo */}
                      <path d="M 22 33 h 16 L 36 38 H 24 Z" fill="#334155" stroke="#1e293b" strokeWidth="0.5"/>
                      <line x1="23.5" y1="34.5" x2="36.5" y2="34.5" stroke="#cbd5e1" strokeWidth="0.5"/>
                      <line x1="24.5" y1="36.2" x2="35.5" y2="36.2" stroke="#cbd5e1" strokeWidth="0.5"/>
                      <ellipse cx={30} cy={35.2} rx={1.8} ry={1.0} fill="none" stroke="#e2e8f0" strokeWidth="0.6"/>
                      {/* Modern H1 Headlamps with amber corner indicators */}
                      <path d="M 14 31 L 21.5 33 L 20 37 L 14.5 35.5 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.5"/>
                      <path d="M 14.5 31.5 L 18 33.5 L 16.5 36 Z" fill="#fef08a" opacity="0.8"/>
                      <path d="M 46 31 L 38.5 33 L 40 37 L 45.5 35.5 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.5"/>
                      <path d="M 45.5 31.5 L 42 33.5 L 43.5 36 Z" fill="#fef08a" opacity="0.8"/>
                      {/* License plate on bumper with Paraguay badge look */}
                      <rect x="22" y="42" width="16" height="4.2" fill="#f8fafc" stroke="#1e293b" strokeWidth="0.6" rx="0.5"/>
                      <rect x="22.2" y="42.2" width="15.6" height="3.8" fill="none" stroke="#3b82f6" strokeWidth="0.2"/>
                      <text x="30" y="44.8" fontSize="2" fontWeight="900" textAnchor="middle" fill="#1e293b" letterSpacing="0.1">AMBULANCIA</text>
                      {/* Green Siren Lightbar on roof (from the photo) */}
                      <rect x="18" y="14" width="24" height="3.5" rx="1.5" fill="#10b981" stroke="#047857" strokeWidth="0.5"/>
                      <rect x="28" y="17.5" width="4" height="1" fill="#475569"/>
                      <rect x="27" y="14.3" width="6" height="2.8" fill="#e2e8f0" opacity="0.6" rx="0.5"/>
                    </svg>
                    <span className="text-[10px] font-bold text-slate-600 mt-2">Vista Delantera</span>
                  </div>

                  <div className="bg-white border p-3 rounded-lg flex flex-col items-center shadow-xs">
                    <svg viewBox="0 0 60 50" className="w-full h-auto max-h-[64px]">
                      <ellipse cx="30" cy="45" rx="19" ry="1.2" fill="#cbd5e1"/>
                      {/* Body and rear frame with spoiler */}
                      <path d="M 14 43 V 18 c 0 -3 2 -5 5 -5 h 22 c 3 0 5 2 5 5 v 25 z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round"/>
                      <path d="M 16 13.2 h 28 L 41 15.5 H 19 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="0.6"/>
                      {/* Orange flashing beacons on the spoiler (left and right corners) */}
                      <rect x="17" y={11.2} width="3" height="2" rx={0.5} fill="#f59e0b" stroke="#d97706" strokeWidth="0.4"/>
                      <rect x="40" y={11.2} width="3" height="2" rx={0.5} fill="#f59e0b" stroke="#d97706" strokeWidth="0.4"/>
                      {/* Tinted back windshield with wiper */}
                      <rect x="17" y="16" width="26" height="11" rx="1.5" fill="#1e293b" opacity="0.85" stroke="#1e293b" strokeWidth="0.5"/>
                      <line x1="30" y1="25" x2="38" y2="25.5" stroke="#475569" strokeWidth="0.6"/>
                      {/* Green horizontal stripe on tailgate */}
                      <rect x="14" y="29" width="32" height="1.5" fill="#10b981"/>
                      {/* Green cross on target location (RIGHT side, from photo) */}
                      <path d="M 37.5 29.7 h 3 v -1.2 h 1.2 v 1.2 h 3 v 1.2 h -3 v 1.2 h -1.2 v -1.2 h -3 z" fill="#10b981"/>
                      {/* Hyundai silver logo */}
                      <ellipse cx="30" cy="31" rx="1.5" ry={1} fill="none" stroke="#94a3b8" strokeWidth="0.4"/>
                      {/* Silver back door handle */}
                      <rect x="28" y="32.5" width="4" height="0.8" rx="0.2" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.3"/>
                      {/* Hyundai and H1 chrome badge decals look alike */}
                      <rect x="17.5" y="31.2" width="3.5" height="0.5" fill="#cbd5e1" />
                      <rect x="39" y="31.2" width="3.5" height="0.5" fill="#cbd5e1" />
                      {/* Tall red outer vertical taillights */}
                      <path d="M 14 24 h 2.5 V 38 H 14 Z" fill="#ef4444" stroke="#1e293b" strokeWidth="0.5"/>
                      <rect x="14" y="27" width="2.5" height="3" fill="#f59e0b"/>
                      <path d="M 43.5 24 H 46 V 38 H 43.5 Z" fill="#ef4444" stroke="#1e293b" strokeWidth="0.5"/>
                      <rect x="43.5" y="27" width="2.5" height="3" fill="#f59e0b"/>
                      {/* Paraguayan license plate "AAUD 717" with blue top banner */}
                      <rect x="22" y="35" width="16" height="5.5" rx={0.5} fill="#f8fafc" stroke="#1e293b" strokeWidth="0.6"/>
                      <rect x="22.2" y="35.2" width="15.6" height="5.1" fill="none" stroke="#3b82f6" strokeWidth="0.2"/>
                      <text x="30" y="38" fontSize="2.5" fontWeight="900" textAnchor="middle" fill="#1e293b" letterSpacing="0.1">AAUD 717</text>
                      <text x="30" y={39.7} fontSize="0.8" fontWeight="bold" textAnchor="middle" fill="#64748b">PARAGUAY</text>
                    </svg>
                    <span className="text-[10px] font-bold text-slate-600 mt-2">Vista Posterior</span>
                  </div>

                  <div className="bg-white border p-3 rounded-lg flex flex-col items-center shadow-xs">
                    <svg viewBox="0 0 120 50" className="w-full h-auto max-h-[64px]">
                      <ellipse cx="28" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                      <ellipse cx="92" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                      {/* Base Body Shell (white) */}
                      <path d="M 108 37 h -12 L 95 35 h -11 l -1 2 h -51 l -1 -2 h -11 l -1 2 h -10 V 16 c 0 -2 1 -3 3 -3 H 80 L 96 16 L 107 28 c 1 1 1 3 1 4 z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round"/>
                      {/* Green horizontal stripe */}
                      <rect x="11" y="29.5" width="97" height="2" fill="#10b981"/>
                      {/* Green cross on sliding door */}
                      <path d="M 60 22 h 4 v -3 h 2 v 3 h 4 v 2 h -4 v 3 h -2 v -3 h -4 z" fill="#10b981" />
                      {/* Front wrap-around headlight */}
                      <path d="M 108 32 c 0 -2 -2 -4 -5 -4 c -1 1 0 3 5 4 z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.5"/>
                      {/* Rear wrap-around taillight */}
                      <path d="M 9 25 c 0 -1 -1 2 -1 8 h 1" fill="#ef4444" stroke="#b91c1c" strokeWidth="0.5"/>
                      {/* Windows (with realistic dark glass tint) */}
                      <path d="M 94 17 L 81 17 V 25 H 98 H 102 L 94 17 Z" fill="#1e293b" opacity="0.85"/>
                      <rect x="50" y="17" width="28" height="8" rx="1" fill="#1e293b" opacity="0.85"/>
                      <path d="M 47 17 H 15 c -1 0 -2 1 -2 2 v 6 H 47 Z" fill="#1e293b" opacity="0.85"/>
                      {/* Panel dividing lines */}
                      <path d="M 80 15 v 20.5" stroke="#94a3b8" strokeWidth="0.8" />
                      <path d="M 49 15 v 19" stroke="#94a3b8" strokeWidth="0.8" />
                      {/* Green siren bar over front cabin (from the photo) */}
                      <rect x="67" y="10" width="10" height="3.5" rx="1" fill="#10b981" stroke="#047857" strokeWidth="0.5"/>
                      <rect x="71" y="13.5" width="2" height="1" fill="#475569" stroke="none"/>
                      {/* Orange warning beacon over rear spoiler (mirrors left) */}
                      <rect x="12.5" y="12" width="2.5" height="2" rx="0.5" fill="#f59e0b" stroke="#d97706" strokeWidth="0.4"/>
                      {/* Highly realistic 6-spoke alloy wheels (as on the vehicle) */}
                      <circle cx="28" cy="37" r="6" fill="#1e293b"/>
                      <circle cx="28" cy="37" r="3.7" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5"/>
                      <circle cx="28" cy="37" r="1.1" fill="#94a3b8"/>
                      <line x1="28" y1="33.3" x2="28" y2="40.7" stroke="#475569" strokeWidth="0.6"/>
                      <line x1="24.8" y1="35.15" x2="31.2" y2="38.85" stroke="#475569" strokeWidth="0.6"/>
                      <line x1="24.8" y1="38.85" x2="31.2" y2="35.15" stroke="#475569" strokeWidth="0.6"/>
                      
                      <circle cx="92" cy="37" r="6" fill="#1e293b"/>
                      <circle cx="92" cy="37" r="3.7" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5"/>
                      <circle cx="92" cy="37" r="1.1" fill="#94a3b8"/>
                      <line x1="92" y1="33.3" x2="92" y2="40.7" stroke="#475569" strokeWidth="0.6"/>
                      <line x1="88.8" y1="35.15" x2="95.2" y2="38.85" stroke="#475569" strokeWidth="0.6"/>
                      <line x1="88.8" y1="38.85" x2="95.2" y2="35.15" stroke="#475569" strokeWidth="0.6"/>
                    </svg>
                    <span className="text-[10px] font-bold text-slate-600 mt-2">Lateral Derecho</span>
                  </div>
                </div>
              </div>

              {/* Primary Form Elements: Kilometraje, Combustible, Luces, AC y Varios */}
              <div className="grid md:grid-cols-2 gap-6 pt-2">
                
                {/* Column 1: Kilometraje, combustible, aire acondicionado */}
                <div className="space-y-4">
                  <div className="bg-white rounded-xl border p-4 shadow-xs space-y-3">
                    <h4 className="font-extrabold text-sm border-b pb-2 text-slate-800 flex items-center gap-1.5">
                      <span className="text-red-650">📈</span> Rendimiento y Chasis
                    </h4>
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Kilometraje Actual (km)</label>
                      <input
                        type="number"
                        required
                        placeholder="Ingrese kilometraje total..."
                        value={ambulanciaKilometraje}
                        onChange={e => setAmbulanciaKilometraje(e.target.value)}
                        className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-red-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Nivel de Combustible</label>
                      <div className="grid grid-cols-4 gap-2">
                        {["1/4", "1/2", "3/4", "FULL"].map(val => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setAmbulanciaCombustible(val as any)}
                            className={`py-2 rounded-lg font-black text-xs transition border ${ambulanciaCombustible === val ? "bg-red-650 text-white border-red-650 shadow" : "bg-white hover:bg-slate-100 text-slate-600 border-slate-200"}`}
                          >
                            {val === "FULL" ? "FULL" : `${val}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border p-4 shadow-xs space-y-3">
                    <h4 className="font-extrabold text-sm border-b pb-2 text-slate-800 flex items-center gap-1.5">
                      <span className="text-red-650">❄️</span> Aire Acondicionado
                    </h4>
                    <div className="grid gap-2">
                      <label className="flex items-center gap-2.5 p-2 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer font-semibold transition border border-slate-100">
                        <input
                          type="checkbox"
                          checked={ambulanciaAire.frontal}
                          onChange={e => setAmbulanciaAire(prev => ({ ...prev, frontal: e.target.checked }))}
                          className="w-4 h-4 text-red-650 focus:ring-red-500 border-slate-300 rounded"
                        />
                        <span>Aire Acondicionado Frontal (Chofer)</span>
                      </label>
                      <label className="flex items-center gap-2.5 p-2 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer font-semibold transition border border-slate-100">
                        <input
                          type="checkbox"
                          checked={ambulanciaAire.cabinaPosterior}
                          onChange={e => setAmbulanciaAire(prev => ({ ...prev, cabinaPosterior: e.target.checked }))}
                          className="w-4 h-4 text-red-650 focus:ring-red-500 border-slate-300 rounded"
                        />
                        <span>Aire Acondicionado Cabina Posterior (Pacientes)</span>
                      </label>
                      <label className="flex items-center gap-2.5 p-2 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer font-semibold transition border border-slate-100">
                        <input
                          type="checkbox"
                          checked={ambulanciaAire.extractor}
                          onChange={e => setAmbulanciaAire(prev => ({ ...prev, extractor: e.target.checked }))}
                          className="w-4 h-4 text-red-650 focus:ring-red-500 border-slate-300 rounded"
                        />
                        <span>Extractor de Aire</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Column 2: Luces y Barra de sirenas */}
                <div className="bg-white rounded-xl border p-4 shadow-xs space-y-3">
                  <h4 className="font-extrabold text-sm border-b pb-2 text-slate-800 flex items-center gap-1.5">
                    <span className="text-red-650">💡</span> Control de Luces y Sirena
                  </h4>

                  <div className="space-y-4">
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">Luces Externas</span>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries({
                          baja: "Luz de Baja",
                          alta: "Luz de Alta",
                          buscahuella: "Buscahuellas",
                          stop: "Luces de Stop / Freno"
                        }).map(([k, label]) => (
                          <label key={k} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg cursor-pointer transition border border-slate-100 hover:bg-slate-100">
                            <input
                              type="checkbox"
                              checked={(ambulanciaLuces as any)[k]}
                              onChange={e => setAmbulanciaLuces(prev => ({ ...prev, [k]: e.target.checked }))}
                              className="w-4 h-4 text-red-650 rounded border-slate-300 focus:ring-red-500"
                            />
                            <span className="font-semibold text-slate-700">{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">Luces Internas (Cabinas)</span>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries({
                          cabinaFrontal: "Luz Cabina Frontal",
                          cabinaPosterior: "Luz Cabina Posterior"
                        }).map(([k, label]) => (
                          <label key={k} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg cursor-pointer transition border border-slate-100 hover:bg-slate-100">
                            <input
                              type="checkbox"
                              checked={(ambulanciaLuces as any)[k]}
                              onChange={e => setAmbulanciaLuces(prev => ({ ...prev, [k]: e.target.checked }))}
                              className="w-4 h-4 text-red-650 rounded border-slate-300 focus:ring-red-500"
                            />
                            <span className="font-semibold text-slate-700">{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">Barra de Alarma y Sirena</span>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries({
                          barraFrontal: "Barra Luces Frontales",
                          barraPosterior: "Barra Luces Posteriores",
                          sirenaVolumen: "Alarma Volumen",
                          sirenaSound: "Sirena Sonido Acoplamiento"
                        }).map(([k, label]) => {
                          const stateKey = k === "sirenaSound" ? "sirenaSonido" : k;
                          return (
                            <label key={k} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg cursor-pointer transition border border-slate-100 hover:bg-slate-100">
                              <input
                                type="checkbox"
                                checked={(ambulanciaLuces as any)[stateKey]}
                                onChange={e => setAmbulanciaLuces(prev => ({ ...prev, [stateKey]: e.target.checked }))}
                                className="w-4 h-4 text-red-650 rounded border-slate-300 focus:ring-red-500"
                              />
                              <span className="font-semibold text-slate-700">{label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Varios, Observaciones y Comentarios final */}
              <div className="bg-white rounded-xl border p-4 shadow-xs grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Radio de Transmisión (Descripción/Falta)</label>
                  <input
                    type="text"
                    placeholder="Ej. Funcionando con señal limpia..."
                    value={ambulanciaRadio}
                    onChange={e => setAmbulanciaRadio(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-red-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Neumáticos (Descripción/Presión)</label>
                  <input
                    type="text"
                    placeholder="Ej. Presión 35 PSI, sin desgaste..."
                    value={ambulanciaNeumaticos}
                    onChange={e => setAmbulanciaNeumaticos(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-red-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Estado de la Batería (Voltios/Estado)</label>
                  <input
                    type="text"
                    placeholder="Ej. 12.6V, bornes limpios, carga OK..."
                    value={ambulanciaBateria}
                    onChange={e => setAmbulanciaBateria(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-red-500 bg-white"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl border p-4 shadow-xs space-y-3">
                <span className="block font-bold text-slate-800 text-xs uppercase border-b pb-1">Comentarios Generales y Firmas</span>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Observaciones Generales</label>
                    <textarea
                      placeholder="Cargue observaciones detectadas en este control..."
                      value={ambulanciaObservaciones}
                      onChange={e => setAmbulanciaObservaciones(e.target.value)}
                      className="w-full border p-2.5 rounded-lg h-24 focus:ring-1 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Detalle/s observado/s</label>
                    <textarea
                      placeholder="Indique detalles estructurales o mecánicos específicos..."
                      value={ambulanciaDetallesObservados}
                      onChange={e => setAmbulanciaDetallesObservados(e.target.value)}
                      className="w-full border p-2.5 rounded-lg h-24 focus:ring-1 focus:ring-red-500"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-slate-750 font-black mb-1">Firma del Responsable (Nombre y SSO)</label>
                  <input
                    type="text"
                    required
                    value={ambulanciaResponsable}
                    onChange={e => setAmbulanciaResponsable(e.target.value)}
                    className="w-full sm:w-1/2 border p-2.5 rounded-lg focus:ring-1 focus:ring-red-500 font-bold text-red-700"
                    placeholder="Nombre del técnico responsable..."
                  />
                </div>
              </div>

              {/* Evidencia Fotográfica (Completa automáticamente la Actividad Diaria) */}
              <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl space-y-3">
                <label className="block text-slate-700 font-bold flex items-center gap-1.5 text-xs">
                  <Camera className="w-4 h-4 text-red-650" />
                  Agregar Foto de Evidencia para Actividad Diaria de la Ambulancia
                </label>
                <p className="text-[10px] text-slate-500 leading-relaxed -mt-1.5">
                  📸 <strong>Completa automáticamente la Actividad Diaria:</strong> Al adjuntar una o más fotos aquí, se generará de manera automática un registro de Actividad Diaria en la Bitácora de Actividades con esta evidencia fotográfica de la ambulancia.
                </p>

                <div className="flex gap-3 mb-3">
                  {/* Camera Trigger */}
                  <label className="flex-1 border-2 border-dashed border-red-200 hover:border-red-500 bg-red-50/20 hover:bg-red-50/50 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Camera className="w-5 h-5 text-red-600 animate-pulse" />
                    <span className="font-extrabold text-[9px] text-red-700 text-center uppercase leading-tight">TOMAR CON CÁMARA</span>
                    <span className="text-[8px] text-slate-400">Captura directa</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setAmbulanciaFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>

                  {/* Standard File Picker */}
                  <label className="flex-1 border-2 border-dashed border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                    <Upload className="w-5 h-5 text-slate-500" />
                    <span className="font-extrabold text-[9px] text-slate-700 text-center uppercase leading-tight">SUBIR ARCHIVOS</span>
                    <span className="text-[8px] text-slate-400">Seleccionar fotos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={e => {
                        handleMultipleFiles(e.target.files, (newPhotos) => {
                          setAmbulanciaFoto(prev => {
                            const list = getFotosList(prev);
                            return [...list, ...newPhotos].join("|");
                          });
                        });
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {getFotosList(ambulanciaFoto).length > 0 && (
                  <div className="border rounded-xl p-3 bg-white space-y-2">
                    <div className="flex justify-between items-center border-b pb-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Imágenes Cargadas ({getFotosList(ambulanciaFoto).length})</span>
                      <button
                        type="button"
                        onClick={() => setAmbulanciaFoto("")}
                        className="text-[9px] text-red-600 hover:underline font-bold"
                      >
                        Quitar todas
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {getFotosList(ambulanciaFoto).map((fUrl, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border bg-white group shadow-sm">
                          <img src={fUrl} alt={`Ambulancia ${idx}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              setAmbulanciaFoto(prev => removeFotoFromField(prev, idx));
                            }}
                            className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 shadow hover:bg-red-700 transition"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2 flex-shrink-0">
                <button type="submit" className="flex-1 py-3 bg-red-650 hover:bg-red-750 text-white font-black text-sm rounded-xl shadow-lg transition active:scale-95 duration-75">
                  💾 Guardar Control de Ambulancia
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const tempPayload = {
                      chapa: ambulanciaChapa,
                      vehiculo: ambulanciaVehiculo,
                      habilitacionAlDia: ambulanciaHabilitacionAlDia,
                      fechaVencimientoHabilitacion: ambulanciaFechaVencimientoHabilitacion,
                      fecha: ambulanciaFecha,
                      turno: ambulanciaTurno,
                      kilometraje: ambulanciaKilometraje,
                      combustible: ambulanciaCombustible,
                      luces: ambulanciaLuces,
                      aireAcondicionado: ambulanciaAire,
                      radio: ambulanciaRadio,
                      neumaticos: ambulanciaNeumaticos,
                      bateria: ambulanciaBateria,
                      observaciones: ambulanciaObservaciones,
                      detallesObservados: ambulanciaDetallesObservados,
                      responsable: ambulanciaResponsable || usuarioActivo?.nombre || "Técnico"
                    };
                    handleImprimirAmbulancia(tempPayload as any);
                  }}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-900 text-white font-black text-sm rounded-xl shadow-lg transition active:scale-95 duration-75 flex items-center justify-center gap-1.5"
                >
                  🖨️ Imprimir Formato Directamente
                </button>
                <button
                  type="button"
                  onClick={() => setShowAmbulanciaModal(false)}
                  className="flex-1 py-3 border border-slate-200 text-slate-650 hover:bg-slate-50 font-bold text-sm rounded-xl transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ambulance Control Register Viewer Modal */}
      {showViewAmbulanciaModal && selectedChecklistForView && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl border-t-8 border-red-600 max-h-[90vh] flex flex-col text-xs leading-relaxed text-slate-800">
            <div className="flex justify-between items-start border-b pb-3 flex-shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xl">🚑</span>
                <div>
                  <h3 className="font-extrabold text-base text-slate-850">Control de Ambulancia Completado</h3>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">Código de Documento: REG-SSO-017 / Rev. 00</p>
                </div>
              </div>
              <button
                onClick={() => setShowViewAmbulanciaModal(false)}
                className="p-1 rounded-full text-slate-450 hover:bg-slate-100 hover:text-slate-650"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto pr-2 flex-1">
              
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 border rounded-xl font-medium">
                <div><b>Fecha del Control:</b> <span className="text-red-700 font-bold">{selectedChecklistForView.fecha}</span></div>
                <div><b>Turno:</b> <span className="text-slate-700 font-bold">{selectedChecklistForView.turno || "N/A"}</span></div>
                <div><b>Vehículo Comercial:</b> <span>{selectedChecklistForView.vehiculo || "Ambulancia"}</span></div>
                <div><b>Chapa de habilitación:</b> <span>{selectedChecklistForView.chapa || "AAUD 717"}</span></div>
                <div><b>Habilitación Vehicular:</b> <span className="font-black text-green-700">{selectedChecklistForView.habilitacionAlDia || "SI"}</span></div>
                <div><b>Vencimiento Habilitación:</b> <span>{selectedChecklistForView.fechaVencimientoHabilitacion?.slice(0, 10) || "N/A"}</span></div>
              </div>

              {/* Data Table */}
              <table className="w-full text-left border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 font-bold uppercase text-[9px]">
                    <th className="p-2 border">Atributo Inspector</th>
                    <th className="p-2 border">Estado / Detalle</th>
                  </tr>
                </thead>
                <tbody className="font-medium text-slate-700">
                  <tr>
                    <td className="p-2.5 border font-bold bg-slate-50/50">Kilometraje</td>
                    <td className="p-2.5 border text-red-700 font-extrabold">{selectedChecklistForView.kilometraje || "0"} km</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border font-bold bg-slate-50/50">Nivel Combustible</td>
                    <td className="p-2.5 border font-extrabold text-slate-800">{selectedChecklistForView.combustible || "Sin datos"}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border font-bold bg-slate-50/50">Luces & Barra de Alarma</td>
                    <td className="p-2.5 border space-y-1">
                      <div className="grid grid-cols-2 gap-x-4">
                        <div><b>Baja:</b> {selectedChecklistForView.luces?.baja ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                        <div><b>Alta:</b> {selectedChecklistForView.luces?.alta ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                        <div><b>Buscahuella:</b> {selectedChecklistForView.luces?.buscahuella ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                        <div><b>Luces de Stop:</b> {selectedChecklistForView.luces?.stop ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                        <div><b>Luces C. Frontal:</b> {selectedChecklistForView.luces?.cabinaFrontal ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                        <div><b>Luces C. Posterior:</b> {selectedChecklistForView.luces?.cabinaPosterior ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                        <div><b>B. Luces Frontales:</b> {selectedChecklistForView.luces?.barraFrontal ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                        <div><b>B. Luces Posteriores:</b> {selectedChecklistForView.luces?.barraPosterior ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                        <div><b>Alarma de Volumen:</b> {selectedChecklistForView.luces?.sirenaVolumen ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                        <div><b>Sirena Sonido:</b> {selectedChecklistForView.luces?.sirenaSonido ? "🟢 Correcto" : "🔴 Apagado/Falta"}</div>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border font-bold bg-slate-50/50">Aire Acondicionado</td>
                    <td className="p-2.5 border">
                      <div className="flex gap-4">
                        <span><b>Frontal:</b> {selectedChecklistForView.aireAcondicionado?.frontal ? "🟢 Operativo" : "🔴 NO"}</span>
                        <span><b>Cabina post:</b> {selectedChecklistForView.aireAcondicionado?.cabinaPosterior ? "🟢 Operativo" : "🔴 NO"}</span>
                        <span><b>Extractor:</b> {selectedChecklistForView.aireAcondicionado?.extractor ? "🟢 Operativo" : "🔴 NO"}</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border font-bold bg-slate-50/50">Varios (Radio, Neumáticos, Batería)</td>
                    <td className="p-2.5 border space-y-1">
                      <div><b>Radio transmisiones:</b> {selectedChecklistForView.radio || "N/A"}</div>
                      <div><b>Presión Neumáticos:</b> {selectedChecklistForView.neumaticos || "N/A"}</div>
                      <div><b>Batería:</b> {selectedChecklistForView.bateria || "N/A"}</div>
                    </td>
                  </tr>
                </tbody>
              </table>

              {selectedChecklistForView.observaciones && (
                <div className="bg-slate-50 p-3 border border-slate-100 rounded-xl">
                  <span className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Observaciones Generales</span>
                  <p className="text-slate-700 font-semibold italic">&ldquo;{selectedChecklistForView.observaciones}&rdquo;</p>
                </div>
              )}

              {selectedChecklistForView.detallesObservados && (
                <div className="bg-slate-50 p-3 border border-slate-100 rounded-xl">
                  <span className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Detalle/s observado/s en la Unidad</span>
                  <p className="text-slate-700 font-semibold italic">&ldquo;{selectedChecklistForView.detallesObservados}&rdquo;</p>
                </div>
              )}

              {/* Reference Views / High-End H1 Ambulance Diagram Grid in View mode */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                <span className="block text-slate-700 font-extrabold uppercase text-[10px] tracking-wider mb-2.5">Esquema de Inspección de Unidad</span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="bg-white border p-3 rounded-lg flex flex-col items-center">
                    <svg viewBox="0 0 120 50" className="w-full h-auto max-h-[64px]">
                      <ellipse cx="28" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                      <ellipse cx="92" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                      <path d="M 12 37 h 12 L 25 35 h 11 l 1 2 h 51 l 1 -2 h 11 l 1 2 h 10 V 16 c 0 -2 -1 -3 -3 -3 H 40 L 24 16 L 13 28 c -1 1 -1 3 -1 4 z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round"/>
                      <path d="M 12.2 29.5 L 24 29.5 L 119 29.5 V 31.5 L 24 31.5 L 12.2 31.5 Z" fill="#10b981"/>
                      <path d="M 33 27 h 4 v -3 h 2 v 3 h 4 v 2 h -4 v 3 h -2 v -3 h -4 z" fill="#10b981" />
                      <path d="M 26 17 L 39 17 V 25 H 22 H 18 L 26 17 Z" fill="#1e293b" opacity="0.85"/>
                      <rect x="42" y="17" width="28" height="8" rx="1" fill="#1e293b" opacity="0.85"/>
                      <path d="M 73 17 H 105 c 1 0 2 1 2 2 v 6 H 73 Z" fill="#1e293b" opacity="0.85"/>
                      <path d="M 40 15 v 20.5" stroke="#94a3b8" strokeWidth="0.8" />
                      <path d="M 41.5 15.5 h 29.5 v 20" stroke="#cbd5e1" strokeWidth="0.6" strokeDasharray="2,2"/>
                      <path d="M 71 15 v 19" stroke="#94a3b8" strokeWidth="0.8" />
                      <circle cx="85" cy="24" r="2.5" stroke="#94a3b8" strokeWidth="0.6" fill="none" />
                      <rect x="44" y="27" width="3" height="1.2" rx="0.3" fill="#1e293b" />
                      <rect x="73" y="27" width="3" height="1.2" rx="0.3" fill="#1e293b" />
                      <rect x="44" y="10" width="8" height="3" rx="1.5" fill="#10b981" stroke="#047857" strokeWidth="0.5"/>
                      <rect x="47" y="8" width="2" height="2" fill="#10b981"/>
                      <path d="M 104 13 L 105 11 H 107 L 108 13 Z" fill="#f59e0b" stroke="#d97706" strokeWidth="0.5"/>
                      <circle cx="28" cy="37" r="6" fill="#1e293b"/>
                      <circle cx="28" cy="37" r="3.5" fill="#f8fafc" stroke="#64748b" strokeWidth="1"/>
                      <circle cx="28" cy="37" r="1" fill="#475569" />
                      <circle cx="92" cy="37" r="6" fill="#1e293b"/>
                      <circle cx="92" cy="37" r="3.5" fill="#f8fafc" stroke="#64748b" strokeWidth="1"/>
                      <circle cx="92" cy="37" r="1" fill="#475569" />
                    </svg>
                    <span className="text-[10px] font-bold text-slate-500 mt-1.5">Lateral Izquierdo</span>
                  </div>
                  
                  <div className="bg-white border p-3 rounded-lg flex flex-col items-center">
                    <svg viewBox="0 0 60 50" className="w-full h-auto max-h-[64px]">
                      <ellipse cx="30" cy="45" rx="20" ry="1.5" fill="#e2e8f0"/>
                      <path d="M 12 21 c -2 0 -3 2 -2 4 l 2 3 h 2 z" fill="#1e293b" stroke="#1e293b" strokeWidth="0.5"/>
                      <path d="M 48 21 c 2 0 3 2 2 4 l -2 3 h -2 z" fill="#1e293b" stroke="#1e293b" strokeWidth="0.5"/>
                      <path d="M 14 43 L 13 23 c 0 -3 2 -5 5 -5 h 24 c 3 0 5 2 5 5 l -1 20 z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round"/>
                      <path d="M 17 20 h 26 L 41 28 H 19 Z" fill="#1e293b" opacity="0.85" stroke="#1e293b" strokeWidth="0.5"/>
                      <path d="M 14.5 35.5 h 31 V 37 h -31 Z" fill="#10b981"/>
                      <path d="M 28 31 h 4 v -1.5 h 1.5 v 1.5 h 4 v 1.5 h -4 v 1.5 h -1.5 v -1.5 h -4 z" fill="#10b981"/>
                      <path d="M 14 36.5 h 4 L 17 40 H 14 Z" fill="#fef08a" stroke="#1e293b" strokeWidth="0.5"/>
                      <path d="M 46 36.5 h -4 L 43 40 H 46 Z" fill="#fef08a" stroke="#1e293b" strokeWidth="0.5"/>
                      <path d="M 20 37.5 h 20 V 40 H 20 Z" fill="#1e293b"/>
                      <path d="M 22 39 h 16" stroke="#94a3b8" strokeWidth="0.5"/>
                      <rect x="23" y="41" width="14" height="3" fill="#f8fafc" stroke="#1e293b" strokeWidth="0.6"/>
                      <text x="30" y="43.2" fontSize="2" fontWeight="900" textAnchor="middle" fill="#1e293b" letterSpacing="0.1">AMBULANCIA</text>
                      <rect x="21" y="15" width="18" height="3" rx="1" fill="#10b981" stroke="#047857" strokeWidth="0.5"/>
                      <rect x="29" y="14" width="2" height="1" fill="#10b981"/>
                    </svg>
                    <span className="text-[10px] font-bold text-slate-500 mt-1.5">Vista Delantera</span>
                  </div>

                  <div className="bg-white border p-3 rounded-lg flex flex-col items-center">
                    <svg viewBox="0 0 60 50" className="w-full h-auto max-h-[64px]">
                      <ellipse cx="30" cy="45" rx="19" ry="1.2" fill="#e2e8f0"/>
                      <path d="M 14 43 V 18 c 0 -3 2 -5 5 -5 h 22 c 3 0 5 2 5 5 v 25 z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round"/>
                      <rect x="17" y="16" width="26" height="11" rx="1" fill="#1e293b" opacity="0.85" stroke="#1e293b" strokeWidth="0.5"/>
                      <path d="M 14.5 32.5 h 31 V 34 h -31 Z" fill="#10b981"/>
                      <path d="M 39 30 h 3 v -1.2 h 1.2 v 1.2 h 3 v 1.2 h -3 v 1.2 h -1.2 v -1.2 h -3 z" fill="#10b981" />
                      <ellipse cx="30" cy="30" rx="1.5" ry="1" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.4"/>
                      <path d="M 14 26 h 2.5 V 39 H 14 Z" fill="#ef4444" stroke="#1e293b" strokeWidth="0.5"/>
                      <rect x="14" y="26" width="2.5" height="4" fill="#f59e0b" />
                      <path d="M 43.5 26 H 46 V 39 H 43.5 Z" fill="#ef4444" stroke="#1e293b" strokeWidth="0.5"/>
                      <rect x="43.5" y="26" width="2.5" height="4" fill="#f59e0b" />
                      <rect x="23" y="36" width="14" height="4.5" rx="0.5" fill="#f8fafc" stroke="#1e293b" strokeWidth="0.6"/>
                      <text x="30" y="39.2" fontSize="2.5" fontWeight="900" textAnchor="middle" fill="#1e293b" letterSpacing="0.1">AAUD 717</text>
                      <text x="30" y="41.2" fontSize="1" textAnchor="middle" fill="#64748b">PARAGUAY</text>
                      <path d="M 17 13 L 18 11 H 20 L 21 13 Z" fill="#f59e0b" stroke="#d97706" strokeWidth="0.4"/>
                      <path d="M 39 13 L 40 11 H 42 L 43 13 Z" fill="#f59e0b" stroke="#d97706" strokeWidth="0.4"/>
                    </svg>
                    <span className="text-[10px] font-bold text-slate-500 mt-1.5">Vista Posterior</span>
                  </div>

                  <div className="bg-white border p-3 rounded-lg flex flex-col items-center">
                    <svg viewBox="0 0 120 50" className="w-full h-auto max-h-[64px]">
                      <ellipse cx="28" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                      <ellipse cx="92" cy="39" rx="10" ry="1.5" fill="#e2e8f0"/>
                      <path d="M 108 37 h -12 L 95 35 h -11 l -1 2 h -51 l -1 -2 h -11 l -1 2 h -10 V 16 c 0 -2 1 -3 3 -3 H 80 L 96 16 L 107 28 c 1 1 1 3 1 4 z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round"/>
                      <path d="M11 29.5 H 107.8 V 31.5 H 11 Z" fill="#10b981"/>
                      <path d="M 81 27 h 4 v -3 h 2 v 3 h 4 v 2 h -4 v 3 h -2 v -3 h -4 z" fill="#10b981" />
                      <path d="M 94 17 L 81 17 V 25 H 98 H 102 L 94 17 Z" fill="#1e293b" opacity="0.85"/>
                      <rect x="50" y="17" width="28" height="8" rx="1" fill="#1e293b" opacity="0.85"/>
                      <path d="M 47 17 H 15 c -1 0 -2 1 -2 2 v 6 H 47 Z" fill="#1e293b" opacity="0.85"/>
                      <path d="M 80 15 v 20.5" stroke="#94a3b8" strokeWidth="0.8" />
                      <path d="M 78.5 15.5 h -29.5 v 20" stroke="#cbd5e1" strokeWidth="0.6" strokeDasharray="2,2"/>
                      <path d="M 49 15 v 19" stroke="#94a3b8" strokeWidth="0.8" />
                      <circle cx="35" cy="24" r="2.5" stroke="#94a3b8" strokeWidth="0.6" fill="none" />
                      <rect x="73" y="27" width="3" height="1.2" rx="0.3" fill="#1e293b" />
                      <rect x="44" y="27" width="3" height="1.2" rx="0.3" fill="#1e293b" />
                      <rect x="68" y="10" width="8" height="3" rx="1.5" fill="#10b981" stroke="#047857" strokeWidth="0.5"/>
                      <rect x="71" y="8" width="2" height="2" fill="#10b981"/>
                      <path d="M 16 13 L 15 11 H 13 L 12 13 Z" fill="#f59e0b" stroke="#d97706" strokeWidth="0.5"/>
                      <circle cx="28" cy="37" r="6" fill="#1e293b"/>
                      <circle cx="28" cy="37" r="3.5" fill="#f8fafc" stroke="#64748b" strokeWidth="1"/>
                      <circle cx="28" cy="37" r="1" fill="#475569" />
                      <circle cx="92" cy="37" r="6" fill="#1e293b"/>
                      <circle cx="92" cy="37" r="3.5" fill="#f8fafc" stroke="#64748b" strokeWidth="1"/>
                      <circle cx="92" cy="37" r="1" fill="#475569" />
                    </svg>
                    <span className="text-[10px] font-bold text-slate-500 mt-1.5">Lateral Derecho</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end p-2 border-t">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold block">TÉCNICO RESPONSABLE REGISTRADOR</span>
                  <span className="text-xs font-extrabold text-red-600 block">{selectedChecklistForView.responsable || selectedChecklistForView.tecnico}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => handleImprimirAmbulancia(selectedChecklistForView)}
                className="flex-1 py-3 bg-red-650 hover:bg-red-750 text-white font-extrabold rounded-lg shadow-md transition flex items-center justify-center gap-1.5"
              >
                🖨️ Imprimir Formato REG-SSO-017
              </button>
              <button
                type="button"
                onClick={() => setShowViewAmbulanciaModal(false)}
                className="flex-1 py-3 border border-slate-200 text-slate-650 hover:bg-slate-50 rounded-lg font-bold"
              >
                Cerrar Vista
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="bg-slate-900 text-white text-center py-4 text-xs mt-12 print:hidden">
        <div>FRIGOCHACO | COMPROMETIDOS CON LA SEGURIDAD, CALIDAD Y BIENESTAR DE NUESTRA GENTE</div>
        <div className="text-slate-500 mt-1">© {new Date().getFullYear()} Sistema de Gestión interna SSO - Creado por Lic. Arnold Martinez</div>
      </footer>

      {/* Custom Confirmation Modal (iframe-safe) */}
      {customConfirm.show && (
        <div className="fixed inset-0 bg-black/65 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border-t-8 border-red-600 space-y-4">
            <div className="flex items-start gap-3 text-left">
              <span className="text-3xl text-red-600 leading-none">⚠️</span>
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">{customConfirm.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{customConfirm.message}</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCustomConfirm(prev => ({ ...prev, show: false }))}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={customConfirm.onConfirm}
                className="px-4 py-2 text-xs font-bold text-white bg-red-650 hover:bg-red-750 rounded-lg shadow transition"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Alert Modal (iframe-safe) */}
      {customAlert.show && (
        <div className="fixed inset-0 bg-black/65 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border-t-8 border-slate-800 space-y-4">
            <div className="flex items-start gap-3 text-left">
              <span className="text-3xl text-blue-650 leading-none">ℹ️</span>
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">{customAlert.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{customAlert.message}</p>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setCustomAlert(prev => ({ ...prev, show: false }))}
                className="px-5 py-2 text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 rounded-lg shadow transition"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* End of Modals/Lightbox/Footer Layout Wrapper */}
      </div>
      )}
    </div>
  );
}
