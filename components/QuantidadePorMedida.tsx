'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeContext';

interface MedidaQtyData {
  medida: string;
  projetadoUn: number;
  realizadoUn: number;
  percentageProj: number;
  percentageReal: number;
  colorRing: string;
  colorDot: string;
}

interface QuantidadePorMedidaProps {
  data: MedidaQtyData[];
}

export const QuantidadePorMedida: React.FC<QuantidadePorMedidaProps> = ({ data }) => {
  const { isDark } = useTheme();

  return (
    <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl h-full transition-all ${
      isDark ? 'bg-slate-900/90 border-slate-800/80' : 'bg-white border-slate-200/90 shadow-slate-200/50'
    }`}>
      <div>
        <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
          Quantidade de Pneus por Medida
        </h3>
        <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Projetado vs. Realizado (Unidades)</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-auto py-3">
        {data.map((item) => {
          const isZero = item.realizadoUn === 0 && item.projetadoUn === 0;
          const pct = item.projetadoUn > 0 ? Math.min(100, Math.round((item.realizadoUn / item.projetadoUn) * 100)) : 0;

          return (
            <div
              key={item.medida}
              className={`flex flex-col items-center text-center p-2.5 rounded-xl border transition-all ${
                isDark ? 'bg-slate-950/40 border-slate-800/50 hover:border-slate-700/60' : 'bg-slate-50/80 border-slate-200 hover:border-slate-300'
              }`}
            >
              <span className={`text-xs font-extrabold tracking-wide whitespace-nowrap ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                {item.medida}
              </span>

              {/* Ring Progress Gauge */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center my-1.5">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Track Circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    className={isDark ? 'stroke-slate-800/90' : 'stroke-slate-200'}
                    strokeWidth="9"
                    fill="transparent"
                  />
                  {/* Progress Circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    className={`${item.colorRing} transition-all duration-700`}
                    strokeWidth="9"
                    strokeDasharray="238.7"
                    strokeDashoffset={isZero ? 238.7 : 238.7 - (238.7 * Math.min(100, pct)) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>

                {/* Center Value */}
                <div className="absolute flex flex-col items-center justify-center">
                  <span className={`text-xl sm:text-2xl font-mono tabular-nums font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {item.realizadoUn}
                  </span>
                  <span className={`text-[8px] sm:text-[9px] uppercase font-extrabold tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    UNIDADES
                  </span>
                </div>
              </div>

              {/* Legends Below Ring */}
              <div className="mt-1 flex flex-col gap-1 text-[10px] w-full px-1">
                <div className={`flex items-center justify-between gap-1 px-2 py-0.5 rounded-md border ${
                  isDark ? 'bg-slate-900/60 text-slate-300 border-slate-800/40' : 'bg-white text-slate-700 border-slate-200'
                }`}>
                  <span className={`flex items-center gap-1 font-semibold shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${item.colorDot}`}></span>
                    Proj:
                  </span>
                  <span className={`font-mono tabular-nums font-bold whitespace-nowrap ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    {item.projetadoUn} <span className={`text-[9px] font-normal ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>({item.percentageProj}%)</span>
                  </span>
                </div>

                <div className={`flex items-center justify-between gap-1 px-2 py-0.5 rounded-md border ${
                  isDark ? 'bg-slate-900/60 text-slate-300 border-slate-800/40' : 'bg-white text-slate-700 border-slate-200'
                }`}>
                  <span className={`flex items-center gap-1 font-semibold shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${item.colorDot}`}></span>
                    Real:
                  </span>
                  <span className={`font-mono tabular-nums font-bold whitespace-nowrap ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    {item.realizadoUn} <span className={`text-[9px] font-normal ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>({item.percentageReal}%)</span>
                  </span>
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};



