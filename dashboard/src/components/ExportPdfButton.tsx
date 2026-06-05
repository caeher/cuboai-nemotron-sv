'use client';

import React, { useState } from 'react';
import { FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PersonData, DashboardStats } from '@/lib/data';

interface ExportPdfButtonProps {
  departamento: string;
  sexo: string;
  nivel_educativo: string;
  sin_acceso_financiero: string;
  search: string;
}

export default function ExportPdfButton({
  departamento,
  sexo,
  nivel_educativo,
  sin_acceso_financiero,
  search,
}: ExportPdfButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Build query string
      const params = new URLSearchParams({
        departamento,
        sexo,
        nivel_educativo,
        sin_acceso_financiero,
        search,
      });

      // Fetch the filtered data from our API route (limited to 2000 rows max)
      const res = await fetch(`/api/export?${params.toString()}`);
      if (!res.ok) throw new Error('Error al descargar los datos.');
      
      const { items, total, stats }: { items: PersonData[]; total: number; stats: DashboardStats } = await res.json();

      // Initialize jsPDF document (A4, portrait, millimeters)
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Colors configuration
      const primaryColor = [79, 70, 229]; // Indigo: rgb(79, 70, 229)
      const secondaryColor = [30, 41, 59]; // Slate 800: rgb(30, 41, 59)
      const textColor = [51, 65, 85]; // Slate 600: rgb(51, 65, 85)
      const lightBg = [248, 250, 252]; // Slate 50: rgb(248, 250, 252)

      // Margins
      const marginX = 15;
      let currentY = 15;

      // 1. Header Area
      doc.setFillColor(30, 41, 59); // Dark background header strip
      doc.rect(0, 0, 210, 42, 'F');

      // Header Text
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('NEMOTRON SV', marginX, 16);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(199, 210, 254); // Light indigo text
      doc.text('Reporte Socioeconómico y Exclusión Financiera', marginX, 23);

      // Date of Export
      const today = new Date().toLocaleDateString('es-SV', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184); // Slate 400
      doc.text(`Generado: ${today}`, 210 - marginX, 16, { align: 'right' });
      doc.text('El Salvador - Muestra Demográfica', 210 - marginX, 23, { align: 'right' });

      // Clean filter string
      const activeFilters = [
        departamento !== 'all' ? `Depto: ${departamento}` : null,
        sexo !== 'all' ? `Sexo: ${sexo}` : null,
        nivel_educativo !== 'all' ? `Edu: ${nivel_educativo}` : null,
        sin_acceso_financiero !== 'all' ? `Exclusión: ${sin_acceso_financiero === 'true' ? 'Sin Acceso' : 'Con Acceso'}` : null,
        search ? `Buscar: "${search}"` : null,
      ]
        .filter(Boolean)
        .join(' | ');

      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      doc.text(`Filtros activos: ${activeFilters || 'Ninguno (Datos Completos)'}`, marginX, 34);

      currentY = 50;

      // 2. Executive Summary Cards (drawn as beautiful vector boxes)
      const boxWidth = 42;
      const boxHeight = 22;
      const boxGap = 6;
      const statsList = [
        { label: 'Población Filtrada', value: total.toLocaleString() },
        { label: 'Ingreso Promedio', value: `$${stats.ingresoPromedio.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
        { label: 'Tasa de Exclusión', value: `${stats.exclusionFinancieraTasa.toFixed(1)}%` },
        { label: 'Excluidos (Total)', value: stats.excluidosTotal.toLocaleString() },
      ];

      statsList.forEach((stat, index) => {
        const x = marginX + index * (boxWidth + boxGap);
        // Draw card background
        doc.setFillColor(241, 245, 249); // light grey
        doc.roundedRect(x, currentY, boxWidth, boxHeight, 2, 2, 'F');
        
        // Draw a tiny top border line with primary color
        doc.setFillColor(79, 70, 229);
        doc.rect(x, currentY, boxWidth, 1.5, 'F');

        // Draw labels
        doc.setTextColor(100, 116, 139); // slate 500
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.text(stat.label.toUpperCase(), x + 3, currentY + 6);

        // Draw values
        doc.setTextColor(15, 23, 42); // slate 900
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(stat.value, x + 3, currentY + 15);
      });

      currentY += boxHeight + 10;

      // Title for the table
      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('REGISTROS POBLACIONALES DETALLADOS', marginX, currentY);
      
      // Subtitle with total rows disclaimer
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      const rowCountText = total > 2000
        ? `* Mostrando los primeros 2,000 registros de un total de ${total.toLocaleString()} para optimizar el documento.`
        : `* Reporte completo que abarca los ${total.toLocaleString()} registros filtrados.`;
      doc.text(rowCountText, marginX, currentY + 4);

      currentY += 8;

      // 3. Table of Records
      const tableHeaders = [
        ['Edad', 'Sexo', 'Departamento', 'Ocupación', 'Ingreso', 'Acceso Finan.', 'Meta Principal'],
      ];

      const tableRows = items.map((item) => [
        `${item.edad} años`,
        item.sexo,
        item.departamento,
        item.ocupacion,
        `$${item.ingreso_estimado_usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        item.sin_acceso_financiero ? 'Sin Acceso' : 'Con Acceso',
        item.meta_principal,
      ]);

      autoTable(doc, {
        startY: currentY,
        head: tableHeaders,
        body: tableRows,
        theme: 'striped',
        headStyles: {
          fillColor: [79, 70, 229], // Indigo 600
          textColor: [255, 255, 255],
          fontSize: 8,
          fontStyle: 'bold',
          halign: 'left',
        },
        bodyStyles: {
          fontSize: 7.5,
          textColor: [51, 65, 85],
        },
        columnStyles: {
          0: { cellWidth: 15 }, // Edad
          1: { cellWidth: 15 }, // Sexo
          2: { cellWidth: 25 }, // Departamento
          3: { cellWidth: 35 }, // Ocupacion
          4: { cellWidth: 20, halign: 'right' }, // Ingreso
          5: { cellWidth: 22 }, // Acceso
          6: { cellWidth: 55 }, // Meta Principal
        },
        margin: { left: marginX, right: marginX },
        styles: {
          overflow: 'ellipsize',
          cellPadding: 2,
        },
      });

      // 4. Page numbering footer (Apply to all generated pages)
      const pageCount = doc.internal.pages.length - 1;
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        
        // Footer line
        doc.setDrawColor(226, 232, 240); // slate 200
        doc.setLineWidth(0.2);
        doc.line(marginX, 287, 210 - marginX, 287);

        // Footer Text
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184); // slate 400
        doc.text('Nemotron SV - Sistema de Dashboard Administrativo', marginX, 291);
        doc.text(`Página ${i} de ${pageCount}`, 210 - marginX, 291, { align: 'right' });
      }

      // Download file
      const filename = `Reporte_Nemotron_SV_${new Date().toISOString().slice(0,10)}.pdf`;
      doc.save(filename);
    } catch (error) {
      console.error(error);
      alert('Hubo un error al generar el archivo PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className={`inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2 px-4 text-sm font-semibold transition shadow-lg shadow-indigo-600/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <FileDown size={16} className={isExporting ? 'animate-bounce' : ''} />
      {isExporting ? 'Generando PDF...' : 'Exportar PDF'}
    </button>
  );
}
