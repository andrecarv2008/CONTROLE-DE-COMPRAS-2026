'use client';

import React, { useSyncExternalStore } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/lib/data';
import { useTheme } from '@/context/ThemeContext';

const emptySubscribe = () => () => {};
const useIsMounted = () =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

export interface ShareMedidaItem {
  medida: string;
  valor: number;
  pct: number;
  color: string;
}

interface DistribuicaoMedidaChartProps {
  data: ShareMedidaItem[];
}

export const DistribuicaoMedidaChart: React.FC<DistribuicaoMedidaChartProps> = ({ data }) => {
  const { isDark } = useTheme();
  const isMounted = useIsMounted();

  const chartData = data.map((d) => ({
    name: d.medida,
    value: d.valor,
    pct: d.pct,
    color: d.color,
  }));

  const totalVal = data.reduce((acc, curr) => acc + curr.valor, 0);

  return (
    <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl h-full transition-all ${
      isDark ? 'bg-slate-900/90 border-slate-800/80' : 'bg-white border-slate-200/90 shadow-slate-200/50'
    }`}>
      <div>
        <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
          Distribuição por Medida (R$)
        </h3>
        <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Participação no total realizado</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-2 my-auto pt-2">
        {/* Donut Pie */}
        <div className="w-full h-36 relative flex items-center justify-center">
          {isMounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.length > 0 && totalVal > 0 ? chartData : [{ name: 'Sem dados', value: 1, color: isDark ? '#334155' : '#cbd5e1', pct: 0 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={38}
                  outerRadius={56}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {(chartData.length > 0 && totalVal > 0 ? chartData : [{ color: isDark ? '#334155' : '#cbd5e1' }]).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke={isDark ? '#0f172a' : '#ffffff'} strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    borderRadius: '12px',
                    color: isDark ? '#f8fafc' : '#0f172a',
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                  }}
                  formatter={(val: any) => [formatCurrency(Number(val)), 'Valor Realizado']}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center opacity-50 text-xs">
              Carregando gráfico...
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2 text-xs">
          {data.map((item) => (
            <div key={item.medida} className="flex flex-col gap-0.5">
              <div className={`flex items-center gap-1.5 font-extrabold text-[11px] ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                ></span>
                <span>{item.medida}</span>
              </div>
              <p className={`text-[10px] pl-4 font-mono tabular-nums font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {formatCurrency(item.valor)} ({item.pct}%)
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


