'use client';

import React, { useState } from 'react';
import { formatCurrency } from '@/lib/data';
import { useTheme } from '@/context/ThemeContext';

export interface FilialDesempenhoRow {
  filial: string;
  projetadoVal: number;
  realizadoVal: number;
  desvioVal: number;
  atingimentoPct: number;
}

interface DesempenhoPorFilialTableProps {
  data: FilialDesempenhoRow[];
}

export const DesempenhoPorFilialTable: React.FC<DesempenhoPorFilialTableProps> = ({ data }) => {
  const { isDark } = useTheme();
  const [sortBy, setSortBy] = useState<'desvio' | 'projetado' | 'realizado' | 'nome'>('desvio');

  const sortedData = [...data].sort((a, b) => {
    if (sortBy === 'desvio') return a.desvioVal - b.desvioVal;
    if (sortBy === 'projetado') return b.projetadoVal - a.projetadoVal;
    if (sortBy === 'realizado') return b.realizadoVal - a.realizadoVal;
    return a.filial.localeCompare(b.filial);
  });

  const totalProjetado = data.reduce((acc, c) => acc + c.projetadoVal, 0);
  const totalRealizado = data.reduce((acc, c) => acc + c.realizadoVal, 0);
  const totalDesvio = totalRealizado - totalProjetado;
  const totalAtingimento = totalProjetado > 0 ? Math.min(100, Math.round((totalRealizado / totalProjetado) * 100)) : 0;

  return (
    <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl h-full transition-all ${
      isDark ? 'bg-slate-900/90 border-slate-800/80' : 'bg-white border-slate-200/90 shadow-slate-200/50'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div>
          <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            Desempenho por Filial
          </h3>
          <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Valores financeiros e desvios por centro de distribuição</p>
        </div>

        <div className="flex items-center gap-2">
          <label className={`text-[10px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Ordenar:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className={`text-[11px] rounded-lg px-2.5 py-1 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer border ${
              isDark ? 'bg-slate-800 text-slate-200 border-slate-700/80' : 'bg-slate-50 text-slate-800 border-slate-300'
            }`}
          >
            <option value="desvio">Maior economia (desvio negativo)</option>
            <option value="projetado">Maior projetado</option>
            <option value="realizado">Maior realizado</option>
            <option value="nome">Nome da filial</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto my-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className={`border-b text-[10px] font-bold uppercase tracking-wider ${
              isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
            }`}>
              <th className="pb-2.5 font-semibold">Filial</th>
              <th className="pb-2.5 text-right font-semibold">Projetado (R$)</th>
              <th className="pb-2.5 text-right font-semibold">Realizado (R$)</th>
              <th className="pb-2.5 text-right font-semibold">Desvio (R$)</th>
              <th className="pb-2.5 text-center font-semibold">% Ating.</th>
              <th className="pb-2.5 text-left pl-3 font-semibold">Progresso</th>
            </tr>
          </thead>
          <tbody className={`divide-y font-medium ${isDark ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
            {sortedData.map((row) => (
              <tr key={row.filial} className={`transition-colors ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                <td className={`py-2.5 font-extrabold text-xs whitespace-nowrap ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{row.filial}</td>
                <td className={`py-2.5 text-right font-mono tabular-nums text-xs font-semibold ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>
                  {formatCurrency(row.projetadoVal)}
                </td>
                <td className={`py-2.5 text-right font-mono tabular-nums text-xs font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  {formatCurrency(row.realizadoVal)}
                </td>
                <td
                  className={`py-2.5 text-right font-mono tabular-nums text-xs font-bold ${
                    row.desvioVal <= 0
                      ? isDark ? 'text-emerald-400' : 'text-emerald-600'
                      : isDark ? 'text-rose-400' : 'text-rose-600'
                  }`}
                >
                  {formatCurrency(row.desvioVal)}
                </td>
                <td className={`py-2.5 text-center font-mono tabular-nums font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  {row.atingimentoPct}%
                </td>
                <td className="py-2.5 pl-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-20 rounded-full h-1.5 overflow-hidden border ${
                      isDark ? 'bg-slate-800 border-slate-700/50' : 'bg-slate-200 border-slate-300'
                    }`}>
                      <div
                        className={`h-full rounded-full ${isDark ? 'bg-emerald-400' : 'bg-emerald-600'}`}
                        style={{ width: `${Math.min(100, row.atingimentoPct)}%` }}
                      ></div>
                    </div>
                    <span className={`text-[10px] font-mono tabular-nums font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {row.atingimentoPct}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
            {/* TOTAL Row */}
            <tr className={`border-t-2 font-bold ${
              isDark ? 'border-slate-700/80 text-slate-100 bg-slate-800/30' : 'border-slate-300 text-slate-900 bg-slate-100/80'
            }`}>
              <td className="py-3 uppercase tracking-wider text-[11px] font-extrabold">TOTAL</td>
              <td className={`py-3 text-right font-mono tabular-nums text-xs font-bold ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>
                {formatCurrency(totalProjetado)}
              </td>
              <td className={`py-3 text-right font-mono tabular-nums text-xs font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                {formatCurrency(totalRealizado)}
              </td>
              <td className={`py-3 text-right font-mono tabular-nums text-xs font-bold ${
                totalDesvio <= 0
                  ? isDark ? 'text-emerald-400' : 'text-emerald-600'
                  : isDark ? 'text-rose-400' : 'text-rose-600'
              }`}>
                {formatCurrency(totalDesvio)}
              </td>
              <td className={`py-3 text-center font-mono tabular-nums font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{totalAtingimento}%</td>
              <td className={`py-3 pl-3 font-mono tabular-nums ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>100%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};


