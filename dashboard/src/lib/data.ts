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
    };
  }

  let totalIngreso = 0;
  let excluidos = 0;
  const deptoMap: Record<string, number> = {};
  const sexoMap: Record<string, number> = {};
  const eduMap: Record<string, number> = {};

  for (let i = 0; i < total; i++) {
    const item = data[i];
    totalIngreso += item.ingreso_estimado_usd;
    if (item.sin_acceso_financiero) {
      excluidos++;
    }

    deptoMap[item.departamento] = (deptoMap[item.departamento] || 0) + 1;
    sexoMap[item.sexo] = (sexoMap[item.sexo] || 0) + 1;
    eduMap[item.nivel_educativo] = (eduMap[item.nivel_educativo] || 0) + 1;
  }

  return {
    totalRegistros: total,
    ingresoPromedio: totalIngreso / total,
    exclusionFinancieraTasa: (excluidos / total) * 100,
    excluidosTotal: excluidos,
    porDepartamento: deptoMap,
    porSexo: sexoMap,
    porNivelEducativo: eduMap,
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
