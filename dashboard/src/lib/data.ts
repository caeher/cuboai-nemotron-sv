import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

export interface PersonData {
  edad: number;
  sexo: string;
  departamento: string;
  nivel_educativo: string;
  ocupacion: string;
  ingreso_estimado_usd: number;
  sin_acceso_financiero: boolean;
  meta_principal: string;
}

export interface DashboardStats {
  totalRegistros: number;
  ingresoPromedio: number;
  exclusionFinancieraTasa: number;
  excluidosTotal: number;
  porDepartamento: Record<string, number>;
  porSexo: Record<string, number>;
  porNivelEducativo: Record<string, number>;
  ingresoPorEducacion: { nivel: string; promedio: number }[];
  accesoPorSexo: { sexo: string; conAcceso: number; sinAcceso: number }[];
  metasPrincipales: { meta: string; cantidad: number }[];
  distribucionEdades: { rango: string; cantidad: number }[];
}

// Caching in memory for the lifecycle of the dev/prod server
let cachedData: PersonData[] | null = null;

export function getRawData(): PersonData[] {
  if (cachedData) return cachedData;

  const csvPath = path.join(process.cwd(), '../nemotron-sv-muestra.csv');
  
  if (!fs.existsSync(csvPath)) {
    throw new Error(`Archivo CSV no encontrado en: ${csvPath}`);
  }

  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  
  const parsed = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });

  const parsedData = parsed.data as any[];

  cachedData = parsedData.map((row) => ({
    edad: Number(row.edad),
    sexo: String(row.sexo || '').trim(),
    departamento: String(row.departamento || '').trim(),
    nivel_educativo: String(row.nivel_educativo || '').trim(),
    ocupacion: String(row.ocupacion || '').trim(),
    ingreso_estimado_usd: Number(row.ingreso_estimado_usd || 0),
    sin_acceso_financiero: String(row.sin_acceso_financiero).toLowerCase() === 'true' || row.sin_acceso_financiero === true,
    meta_principal: String(row.meta_principal || '').trim(),
  }));

  return cachedData;
}

export function getStats(data: PersonData[]): DashboardStats {
  const total = data.length;
  if (total === 0) {
    return {
      totalRegistros: 0,
      ingresoPromedio: 0,
      exclusionFinancieraTasa: 0,
      excluidosTotal: 0,
      porDepartamento: {},
      porSexo: {},
      porNivelEducativo: {},
      ingresoPorEducacion: [],
      accesoPorSexo: [],
      metasPrincipales: [],
      distribucionEdades: [],
    };
  }

  let totalIngreso = 0;
  let excluidos = 0;
  const deptoMap: Record<string, number> = {};
  const sexoMap: Record<string, number> = {};
  const eduMap: Record<string, number> = {};
  
  // Para promedio de ingresos por nivel educativo
  const eduIncomeSumMap: Record<string, number> = {};
  const eduIncomeCountMap: Record<string, number> = {};

  // Para acceso financiero por sexo
  const accessSexMap: Record<string, { conAcceso: number; sinAcceso: number }> = {};

  // Para metas principales
  const goalsMap: Record<string, number> = {};

  // Para distribución de edades
  const ageGroups = {
    '18-25': 0,
    '26-35': 0,
    '36-45': 0,
    '46-55': 0,
    '56-65': 0,
    '66+': 0,
  };

  for (let i = 0; i < total; i++) {
    const item = data[i];
    totalIngreso += item.ingreso_estimado_usd;
    if (item.sin_acceso_financiero) {
      excluidos++;
    }

    deptoMap[item.departamento] = (deptoMap[item.departamento] || 0) + 1;
    sexoMap[item.sexo] = (sexoMap[item.sexo] || 0) + 1;
    eduMap[item.nivel_educativo] = (eduMap[item.nivel_educativo] || 0) + 1;

    // Calcular suma y conteo de ingresos por educación
    eduIncomeSumMap[item.nivel_educativo] = (eduIncomeSumMap[item.nivel_educativo] || 0) + item.ingreso_estimado_usd;
    eduIncomeCountMap[item.nivel_educativo] = (eduIncomeCountMap[item.nivel_educativo] || 0) + 1;

    // Calcular acceso financiero por sexo
    if (!accessSexMap[item.sexo]) {
      accessSexMap[item.sexo] = { conAcceso: 0, sinAcceso: 0 };
    }
    if (item.sin_acceso_financiero) {
      accessSexMap[item.sexo].sinAcceso++;
    } else {
      accessSexMap[item.sexo].conAcceso++;
    }

    // Calcular frecuencias de metas principales
    goalsMap[item.meta_principal] = (goalsMap[item.meta_principal] || 0) + 1;

    // Agrupar por edades
    const age = item.edad;
    if (age <= 25) ageGroups['18-25']++;
    else if (age <= 35) ageGroups['26-35']++;
    else if (age <= 45) ageGroups['36-45']++;
    else if (age <= 55) ageGroups['46-55']++;
    else if (age <= 65) ageGroups['56-65']++;
    else ageGroups['66+']++;
  }

  const ingresoPorEducacion = Object.keys(eduIncomeSumMap).map((nivel) => ({
    nivel,
    promedio: Math.round((eduIncomeSumMap[nivel] / eduIncomeCountMap[nivel]) * 100) / 100,
  })).sort((a, b) => b.promedio - a.promedio);

  const accesoPorSexo = Object.keys(accessSexMap).map((sexo) => ({
    sexo,
    conAcceso: accessSexMap[sexo].conAcceso,
    sinAcceso: accessSexMap[sexo].sinAcceso,
  }));

  const metasPrincipales = Object.keys(goalsMap).map((meta) => ({
    meta,
    cantidad: goalsMap[meta],
  })).sort((a, b) => b.cantidad - a.cantidad).slice(0, 8);

  const distribucionEdades = Object.keys(ageGroups).map((rango) => ({
    rango,
    cantidad: ageGroups[rango as keyof typeof ageGroups],
  }));

  return {
    totalRegistros: total,
    ingresoPromedio: totalIngreso / total,
    exclusionFinancieraTasa: (excluidos / total) * 100,
    excluidosTotal: excluidos,
    porDepartamento: deptoMap,
    porSexo: sexoMap,
    porNivelEducativo: eduMap,
    ingresoPorEducacion,
    accesoPorSexo,
    metasPrincipales,
    distribucionEdades,
  };
}

export function getFilteredData({
  page = 1,
  limit = 20,
  departamento,
  sexo,
  nivel_educativo,
  sin_acceso_financiero,
  search,
}: {
  page?: number;
  limit?: number;
  departamento?: string;
  sexo?: string;
  nivel_educativo?: string;
  sin_acceso_financiero?: string;
  search?: string;
}) {
  let list = getRawData();

  if (departamento && departamento !== 'all') {
    list = list.filter((x) => x.departamento === departamento);
  }
  if (sexo && sexo !== 'all') {
    list = list.filter((x) => x.sexo === sexo);
  }
  if (nivel_educativo && nivel_educativo !== 'all') {
    list = list.filter((x) => x.nivel_educativo === nivel_educativo);
  }
  if (sin_acceso_financiero && sin_acceso_financiero !== 'all') {
    const target = sin_acceso_financiero === 'true';
    list = list.filter((x) => x.sin_acceso_financiero === target);
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (x) =>
        x.ocupacion.toLowerCase().includes(q) ||
        x.meta_principal.toLowerCase().includes(q)
    );
  }

  const totalFiltered = list.length;
  const stats = getStats(list);
  
  const startIndex = (page - 1) * limit;
  const paginatedList = list.slice(startIndex, startIndex + limit);

  return {
    items: paginatedList,
    total: totalFiltered,
    pages: Math.ceil(totalFiltered / limit),
    stats,
  };
}

// Get unique values for filter dropdowns
export function getFilterMetadata() {
  const data = getRawData();
  const departamentos = Array.from(new Set(data.map((x) => x.departamento))).sort();
  const sexos = Array.from(new Set(data.map((x) => x.sexo))).sort();
  const nivelesEducativos = Array.from(new Set(data.map((x) => x.nivel_educativo))).sort();

  return {
    departamentos,
    sexos,
    nivelesEducativos,
  };
}
