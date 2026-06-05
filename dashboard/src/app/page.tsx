import React from 'react';
import { getFilteredData, getFilterMetadata } from '@/lib/data';
import ExportPdfButton from '@/components/ExportPdfButton';
import { 
  Users, 
  DollarSign, 
  Percent, 
  TrendingDown, 
  Filter, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  RotateCcw,
  BookOpen,
  MapPin,
  Briefcase
} from 'lucide-react';

interface PageProps {
  searchParams: Promise<{
    page?: string;
    departamento?: string;
    sexo?: string;
    nivel_educativo?: string;
    sin_acceso_financiero?: string;
    search?: string;
  }>;
}

export const dynamic = 'force-dynamic';

export default async function DashboardPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Number(params.page || '1');
  const departamento = params.departamento || 'all';
  const sexo = params.sexo || 'all';
  const nivel_educativo = params.nivel_educativo || 'all';
  const sin_acceso_financiero = params.sin_acceso_financiero || 'all';
  const search = params.search || '';

  const { items, total, pages, stats } = getFilteredData({
    page,
    limit: 15,
    departamento,
    sexo,
    nivel_educativo,
    sin_acceso_financiero,
    search,
  });

  const metadata = getFilterMetadata();

  // Color configurations for modern charts/UI
  const primaryGradients = [
    'from-indigo-600 to-violet-600',
    'from-blue-600 to-indigo-600',
    'from-purple-600 to-pink-600',
    'from-rose-600 to-orange-600',
    'from-emerald-600 to-teal-600',
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white pb-12">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="font-extrabold text-white text-lg tracking-wider">N</span>
            </div>
            <div>
              <h1 className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                Nemotron SV
              </h1>
              <p className="text-[10px] text-indigo-400 uppercase tracking-widest font-semibold">
                Panel Administrativo
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ExportPdfButton 
              departamento={departamento}
              sexo={sexo}
              nivel_educativo={nivel_educativo}
              sin_acceso_financiero={sin_acceso_financiero}
              search={search}
            />
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 mr-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Data
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Hero Welcome */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800/80 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 space-y-2 max-w-3xl">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Análisis Socioeconómico y Exclusión Financiera
            </h2>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Explora y gestiona los indicadores clave de la muestra demográfica en El Salvador. Utiliza los filtros avanzados para desglosar la información por departamento, nivel educativo y metas financieras.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Card 1: Total */}
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 hover:border-slate-700 transition duration-300 relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition duration-300"></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Muestra Analizada</span>
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl"><Users size={20} /></div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-black text-white">{stats.totalRegistros.toLocaleString()}</span>
              <p className="text-xs text-slate-500 mt-1">Registros cargados de nemotron-sv</p>
            </div>
          </div>

          {/* Card 2: Avg Income */}
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 hover:border-slate-700 transition duration-300 relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition duration-300"></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ingreso Estimado Promedio</span>
              <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl"><DollarSign size={20} /></div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-black text-white">
                ${stats.ingresoPromedio.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <p className="text-xs text-slate-500 mt-1">USD estimados mensuales</p>
            </div>
          </div>

          {/* Card 3: Exclusion Rate */}
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 hover:border-slate-700 transition duration-300 relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition duration-300"></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tasa de Exclusión</span>
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl"><Percent size={20} /></div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-black text-white">
                {stats.exclusionFinancieraTasa.toFixed(1)}%
              </span>
              <p className="text-xs text-slate-500 mt-1">Personas sin acceso financiero</p>
            </div>
          </div>

          {/* Card 4: Total Excluded */}
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 hover:border-slate-700 transition duration-300 relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-pink-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition duration-300"></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Sin Acceso</span>
              <div className="p-2 bg-rose-500/10 text-rose-400 rounded-xl"><TrendingDown size={20} /></div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-black text-white">{stats.excluidosTotal.toLocaleString()}</span>
              <p className="text-xs text-slate-500 mt-1">Individuos vulnerables excluidos</p>
            </div>
          </div>
        </div>

        {/* Filter and Content section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="font-bold flex items-center gap-2 text-sm text-slate-200">
                  <Filter size={16} className="text-indigo-400" /> Filtros Activos
                </span>
                <a 
                  href="/"
                  className="text-xs text-slate-400 hover:text-indigo-400 flex items-center gap-1 transition"
                >
                  <RotateCcw size={12} /> Limpiar
                </a>
              </div>

              <form method="GET" className="space-y-4">
                {/* Search */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Buscar Ocupación / Meta</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      name="search" 
                      defaultValue={search}
                      placeholder="Ej. Maestro, Negocio..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    />
                    <Search size={14} className="absolute left-3 top-3 text-slate-500" />
                  </div>
                </div>

                {/* Departamento */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Departamento</label>
                  <select 
                    name="departamento" 
                    defaultValue={departamento}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="all">Todos los Departamentos</option>
                    {metadata.departamentos.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                {/* Sexo */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Sexo</label>
                  <select 
                    name="sexo" 
                    defaultValue={sexo}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="all">Todos</option>
                    {metadata.sexos.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Nivel Educativo */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Educación</label>
                  <select 
                    name="nivel_educativo" 
                    defaultValue={nivel_educativo}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="all">Cualquier Nivel</option>
                    {metadata.nivelesEducativos.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>

                {/* Acceso Financiero */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Exclusión Financiera</label>
                  <select 
                    name="sin_acceso_financiero" 
                    defaultValue={sin_acceso_financiero}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="all">Ver Todos</option>
                    <option value="true">Sin Acceso Financiero</option>
                    <option value="false">Con Acceso Financiero</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 text-sm font-semibold transition shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  Aplicar Filtros
                </button>
              </form>
            </div>

            {/* Quick Analytics Summary (Visual Custom Chart Bars) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
              <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2">
                Top Departamentos (Muestra)
              </h3>
              <div className="space-y-3">
                {Object.entries(stats.porDepartamento)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([name, count], index) => {
                    const pct = ((count / total) * 100).toFixed(1);
                    return (
                      <div key={name} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium text-slate-400">
                          <span className="flex items-center gap-1"><MapPin size={10} className="text-indigo-400" /> {name}</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="w-full bg-slate-950 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full bg-gradient-to-r ${primaryGradients[index % primaryGradients.length]}`}
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Table and Demographics Breakdown */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Visual breakdown metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Gender distribution */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h4 className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-4">
                  <Users size={14} className="text-indigo-400" /> Distribución por Género
                </h4>
                <div className="flex items-center gap-4">
                  {Object.entries(stats.porSexo).map(([gender, count]) => {
                    const pct = ((count / total) * 100).toFixed(1);
                    return (
                      <div key={gender} className="flex-1 text-center bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                        <span className="text-xs text-slate-400 font-medium block mb-1">{gender}</span>
                        <span className="text-xl font-extrabold text-white">{pct}%</span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">{count.toLocaleString()}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Education levels */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h4 className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-4">
                  <BookOpen size={14} className="text-indigo-400" /> Niveles de Escolaridad
                </h4>
                <div className="space-y-2 max-h-28 overflow-y-auto pr-1">
                  {Object.entries(stats.porNivelEducativo)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 4)
                    .map(([level, count]) => {
                      const pct = ((count / total) * 100).toFixed(1);
                      return (
                        <div key={level} className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 truncate max-w-[150px] sm:max-w-[180px]">{level}</span>
                          <span className="font-semibold text-slate-200">{pct}% ({count.toLocaleString()})</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* main admin table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
              <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="font-extrabold text-lg text-white">Registros de Población</h3>
                  <p className="text-xs text-slate-500">Mostrando {items.length} de {total.toLocaleString()} registros filtrados</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/40 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                      <th className="py-3 px-4">Edad / Sexo</th>
                      <th className="py-3 px-4">Departamento</th>
                      <th className="py-3 px-4">Educación</th>
                      <th className="py-3 px-4">Ocupación</th>
                      <th className="py-3 px-4 text-right">Ingreso Est.</th>
                      <th className="py-3 px-4">Estado Finan.</th>
                      <th className="py-3 px-4 max-w-[200px] truncate">Meta Principal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-xs">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-500">
                          Ningún registro coincide con los criterios de búsqueda.
                        </td>
                      </tr>
                    ) : (
                      items.map((item, index) => (
                        <tr key={index} className="hover:bg-slate-850/40 transition">
                          <td className="py-3.5 px-4 font-medium text-slate-200">
                            {item.edad} años <span className="text-slate-500">/ {item.sexo}</span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-400">
                            <span className="flex items-center gap-1"><MapPin size={10} className="text-slate-500" /> {item.departamento}</span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-400">{item.nivel_educativo}</td>
                          <td className="py-3.5 px-4 text-slate-300">
                            <span className="flex items-center gap-1"><Briefcase size={10} className="text-slate-500" /> {item.ocupacion}</span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold text-slate-200">
                            ${item.ingreso_estimado_usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3.5 px-4">
                            {item.sin_acceso_financiero ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                Sin Acceso
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Con Acceso
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-slate-400 max-w-[200px] truncate" title={item.meta_principal}>
                            {item.meta_principal}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Paginación */}
              {pages > 1 && (
                <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs bg-slate-950/20">
                  <span className="text-slate-500">
                    Página <strong className="text-slate-300">{page}</strong> de <strong className="text-slate-300">{pages}</strong>
                  </span>
                  <div className="flex gap-1.5">
                    {/* Previous Button */}
                    {page > 1 ? (
                      <a 
                        href={`?page=${page - 1}&departamento=${departamento}&sexo=${sexo}&nivel_educativo=${nivel_educativo}&sin_acceso_financiero=${sin_acceso_financiero}&search=${encodeURIComponent(search)}`}
                        className="p-2 border border-slate-800 hover:border-slate-700 bg-slate-900 text-slate-400 hover:text-white rounded-xl transition flex items-center gap-1"
                      >
                        <ChevronLeft size={14} /> Anterior
                      </a>
                    ) : (
                      <span className="p-2 border border-slate-800/40 bg-slate-950/40 text-slate-600 rounded-xl cursor-not-allowed flex items-center gap-1">
                        <ChevronLeft size={14} /> Anterior
                      </span>
                    )}

                    {/* Next Button */}
                    {page < pages ? (
                      <a 
                        href={`?page=${page + 1}&departamento=${departamento}&sexo=${sexo}&nivel_educativo=${nivel_educativo}&sin_acceso_financiero=${sin_acceso_financiero}&search=${encodeURIComponent(search)}`}
                        className="p-2 border border-slate-800 hover:border-slate-700 bg-slate-900 text-slate-400 hover:text-white rounded-xl transition flex items-center gap-1"
                      >
                        Siguiente <ChevronRight size={14} />
                      </a>
                    ) : (
                      <span className="p-2 border border-slate-800/40 bg-slate-950/40 text-slate-600 rounded-xl cursor-not-allowed flex items-center gap-1">
                        Siguiente <ChevronRight size={14} />
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}
