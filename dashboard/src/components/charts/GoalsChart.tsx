'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

interface GoalsChartProps {
  data: { meta: string; cantidad: number }[];
}

const COLORS = [
  '#3b82f6', // Blue
  '#6366f1', // Indigo
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#f43f5e', // Rose
];

export default function GoalsChart({ data }: GoalsChartProps) {
  return (
    <div className="w-full h-96 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <h3 className="text-sm font-bold text-slate-200 mb-4">
        Metas Principales de la Población
      </h3>
      <div className="w-full h-[calc(100%-2rem)]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={data}
            margin={{ top: 10, right: 20, left: 20, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
            <XAxis
              type="number"
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              type="category"
              dataKey="meta"
              stroke="#64748b"
              fontSize={9}
              tickLine={false}
              axisLine={false}
              width={140}
              tickFormatter={(value) => value.length > 25 ? `${value.substring(0, 22)}...` : value}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '0.75rem',
                color: '#f8fafc',
              }}
              formatter={(value: any) => [`${Number(value).toLocaleString()} personas`, 'Frecuencia']}
            />
            <Bar dataKey="cantidad" radius={[0, 6, 6, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
