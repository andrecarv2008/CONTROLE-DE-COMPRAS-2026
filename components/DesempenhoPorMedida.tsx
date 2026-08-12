'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeContext';

export interface DesempenhoMedidaItem {
  medida: string;
  projetadoUn: number;
  realizadoUn: number;
  atingimentoPct: number;
  representatividadePct: number;
  barColor: string;
}

interface DesempenhoPorMedidaProps {
  data: DesempenhoMedidaItem[];
  totalProjetadoUn: number;
  totalRealizadoUn: number;
  totalAtingimentoPct: number;
}

export const DesempenhoPorMedida: React.FC<DesempenhoPorMedidaProps> = ({
  data,
  totalProjetadoUn,
  totalRealizadoUn,
  totalAtingimentoPct,
}) => {
  const { isDark } = useTheme();

  return (
    <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl h-full transition-all ${
      isDark ? 'bg-slate-900/90 border-slate-800/80' : 'bg-white border-slate-200/90 shadow-slate-200/50'
    }`}>
      <div className="mb-3">
        <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
          Desempenho por Medida
        </h3>
        <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Resumo de volumes e atingimento por especificação</p>
      </div>

      <div className="overflow-x-auto my-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className={`border-b text-[10px] font-bold uppercase tracking-wider ${
              isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
            }`}>
              <th className="pb-2.5 font-semibold">Medida</th>
              <th className="pb-2.5 text-center font-semibold">Projetado (un)</th>
              <th className="pb-2.5 text-center font-semibold">Realizado (un)</th>
              <th className="pb-2.5 text-center font-semibold">% Ating.</th>
              <th className="pb-2.5 text-left pl-3 font-semibold">Representatividade</th>
            </tr>
          </thead>
          <tbody className={`divide-y font-medium ${isDark ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
            {data.map((item) => (
              <tr key={item.medida} className={`transition-colors ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                <td className={`py-2.5 font-extrabold whitespace-nowrap ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{item.medida}</td>
                <td className={`py-2.5 text-center font-mono tabular-nums ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{item.projetadoUn}</td>
                <td className={`py-2.5 text-center font-mono tabular-nums font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{item.realizadoUn}</td>
                <td className={`py-2.5 text-center font-mono tabular-nums font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  {item.atingimentoPct}%
                </td>
                <td className="py-2.5 pl-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-24 rounded-full h-1.5 overflow-hidden border ${
                      isDark ? 'bg-slate-800 border-slate-700/50' : 'bg-slate-200 border-slate-300'
                    }`}>
                      <div
                        className={`h-full rounded-full ${item.barColor}`}
                        style={{ width: `${item.representatividadePct}%` }}
                      ></div>
                    </div>
                    <span className={`text-[11px] font-mono tabular-nums font-bold min-w-[28px] text-right ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {item.representatividadePct}%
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
              <td className="py-3 text-center font-mono tabular-nums">{totalProjetadoUn}</td>
              <td className="py-3 text-center font-mono tabular-nums">{totalRealizadoUn}</td>
              <td className={`py-3 text-center font-mono tabular-nums ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{totalAtingimentoPct}%</td>
              <td className={`py-3 pl-3 font-mono tabular-nums ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>100%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};


