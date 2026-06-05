'use client';

import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface DepartmentDistributionChartProps {
  data: Record<string, number>;
}

const COLORS = [
  '#6366f1', // Indigo
  '#3b82f6', // Blue
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#14b8a6', // Teal
  '#f43f5e', // Rose
];

export default function DepartmentDistributionChart({ data }: DepartmentDistributionChartProps) {
  // Sort and take top 5 departments, group the rest as "Otros"
  const sortedData = Object.entries(data)
    .sort((a, b) => b[1] - a[1]);
  
  const topCount = 5;
  const topItems = sortedData.slice(0, topCount).map(([name, value]) => ({ name, value }));
  const remaining = sortedData.slice(topCount);
  
  if (remaining.length > 0) {
    const othersValue = remaining.reduce((acc, [_, val]) => acc + val, 0);
    topItems.push({ name: 'Otros', value: othersValue });
  }

  const total = topItems.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="w-full h-80 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <h3 className="text-sm font-bold text-slate-200 mb-2">
        Distribución Geográfica (Muestra)
      </h3>
      <div className="w-full h-[calc(100%-1.5rem)] flex flex-col justify-center">
        <div className="w-full h-[75%]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={topItems}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {topItems.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#0f172a" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '0.75rem',
                  color: '#f8fafc',
                }}
                formatter={(value: any) => [
                  `${Number(value).toLocaleString()} (${((value / total) * 100).toFixed(1)}%)`,
                  'Registros'
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-2 justify-center mt-2 text-[10px] text-slate-400">
          {topItems.map((item, idx) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: COLORS[idx % COLORS.length] }}
              ></span>
              <span className="truncate max-w-[80px]">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
