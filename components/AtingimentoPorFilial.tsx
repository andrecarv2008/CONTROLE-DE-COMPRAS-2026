'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeContext';

export interface FilialAtingimentoItem {
  filial: string;
  pct: number;
}

interface AtingimentoPorFilialProps {
  data: FilialAtingimentoItem[];
}

export const AtingimentoPorFilial: React.FC<AtingimentoPorFilialProps> = ({ data }) => {
  const { isDark } = useTheme();

  return (
    <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl h-full transition-all ${
      isDark ? 'bg-slate-900/90 border-slate-800/80' : 'bg-white border-slate-200/90 shadow-slate-200/50'
    }`}>
      <div>
        <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
          % Atingimento por Filial
        </h3>
        <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Taxa de execução orçamentária</p>
      </div>

      <div className="flex flex-col gap-2.5 my-auto pt-3">
        {data.map((item) => (
          <div key={item.filial} className="flex items-center gap-3 text-xs">
            <span className={`w-16 font-extrabold shrink-0 text-[11px] ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
              {item.filial}
            </span>
            <div className={`flex-1 rounded-full h-1.5 overflow-hidden border ${
              isDark ? 'bg-slate-800 border-slate-700/50' : 'bg-slate-200 border-slate-300'
            }`}>
              <div
                className={`h-full rounded-full transition-all duration-500 ${isDark ? 'bg-emerald-400' : 'bg-emerald-600'}`}
                style={{ width: `${Math.min(100, item.pct)}%` }}
              ></div>
            </div>
            <span className={`text-[11px] font-mono tabular-nums font-bold shrink-0 w-10 text-right ${
              isDark ? 'text-emerald-400' : 'text-emerald-600'
            }`}>
              {item.pct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};


