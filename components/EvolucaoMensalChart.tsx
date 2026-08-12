'use client';

import React, { useSyncExternalStore } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { formatCurrencyCompact } from '@/lib/data';
import { useTheme } from '@/context/ThemeContext';

const emptySubscribe = () => () => {};
const useIsMounted = () =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

export interface MonthlyTrendData {
  month: string;
  projetadoVal: number;
  realizadoVal: number;
}

interface EvolucaoMensalChartProps {
  data: MonthlyTrendData[];
}

export const EvolucaoMensalChart: React.FC<EvolucaoMensalChartProps> = ({ data }) => {
  const { isDark } = useTheme();
  const isMounted = useIsMounted();

  return (
    <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl h-full transition-all ${
      isDark ? 'bg-slate-900/90 border-slate-800/80' : 'bg-white border-slate-200/90 shadow-slate-200/50'
    }`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div>
          <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            Projetado vs. Realizado — Evolução Mensal
          </h3>
          <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Gasto acumulado mês a mês (R$)</p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-sky-500 font-bold">
            <span className="w-2.5 h-1 bg-sky-500 rounded-full"></span>
            Projetado
          </span>
          <span className="flex items-center gap-1.5 text-emerald-500 font-bold">
            <span className="w-2.5 h-1 bg-emerald-500 rounded-full"></span>
            Realizado
          </span>
        </div>
      </div>

      <div className="w-full h-52 sm:h-56 mt-2">
        {isMounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 15, right: 15, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorProj" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4ade80" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#4ade80" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} vertical={false} />
              <XAxis
                dataKey="month"
                stroke={isDark ? '#64748b' : '#94a3b8'}
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: isDark ? '#334155' : '#cbd5e1' }}
              />
              <YAxis
                stroke={isDark ? '#64748b' : '#94a3b8'}
                fontSize={10}
                width={65}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrencyCompact(v)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0f172a' : '#ffffff',
                  borderColor: isDark ? '#334155' : '#e2e8f0',
                  borderRadius: '12px',
                  color: isDark ? '#f8fafc' : '#0f172a',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
                }}
                formatter={(value: any, name: any) => [
                  formatCurrencyCompact(Number(value)),
                  name === 'projetadoVal' ? 'Projetado' : 'Realizado',
                ]}
              />
              <Area
                type="monotone"
                dataKey="projetadoVal"
                stroke="#0284c7"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorProj)"
              />
              <Area
                type="monotone"
                dataKey="realizadoVal"
                stroke="#16a34a"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorReal)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-50 text-xs">
            Carregando gráfico...
          </div>
        )}
      </div>
    </div>
  );
};


