'use client';

import React from 'react';
import { formatCurrency } from '@/lib/data';
import { Trophy, ArrowDownRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export interface RankingItem {
  filial: string;
  desvioVal: number;
  atingimentoPct: number;
  realizadoVal: number;
}

interface RankingPorFilialProps {
  data: RankingItem[];
}

export const RankingPorFilial: React.FC<RankingPorFilialProps> = ({ data }) => {
  const { isDark } = useTheme();

  // Sort data by savings (greatest negative desvioVal first, meaning highest savings)
  const sorted = [...data].sort((a, b) => {
    if (a.desvioVal !== b.desvioVal) return a.desvioVal - b.desvioVal;
    return b.realizadoVal - a.realizadoVal;
  });

  const top1 = sorted[0] || { filial: 'CD 88', desvioVal: -64196.20, atingimentoPct: 88, realizadoVal: 454503.80 };
  const top2 = sorted[1] || { filial: 'CD 333', desvioVal: -54391.84, atingimentoPct: 87, realizadoVal: 320853.68 };
  const top3 = sorted[2] || { filial: 'CD 109', desvioVal: -50970.00, atingimentoPct: 84, realizadoVal: 229940.00 };
  const rest = sorted.slice(3);

  const renderAtingimentoBadge = (item: RankingItem) => {
    if (item.atingimentoPct < 100) {
      return (
        <span className={`text-[10px] font-mono tabular-nums font-semibold flex items-center gap-0.5 mt-0.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} title="Executado abaixo do orçado (Economia)">
          <ArrowDownRight className={`w-2.5 h-2.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} /> {item.atingimentoPct}% exec.
        </span>
      );
    }
    if (item.atingimentoPct === 100) {
      return (
        <span className={`text-[10px] font-mono tabular-nums font-semibold flex items-center gap-0.5 mt-0.5 ${isDark ? 'text-cyan-300' : 'text-cyan-700'}`} title="Realizado 100% do orçado (Sem desvio)">
          <CheckCircle2 className={`w-2.5 h-2.5 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`} /> 100% exec.
        </span>
      );
    }
    return (
      <span className={`text-[10px] font-mono tabular-nums font-semibold flex items-center gap-0.5 mt-0.5 ${isDark ? 'text-rose-400' : 'text-rose-600'}`} title="Executado acima do orçado (Sobregasto)">
        <ArrowUpRight className={`w-2.5 h-2.5 ${isDark ? 'text-rose-400' : 'text-rose-600'}`} /> {item.atingimentoPct}% exec.
      </span>
    );
  };

  return (
    <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl h-full transition-all ${
      isDark ? 'bg-slate-900/90 border-slate-800/80' : 'bg-white border-slate-200/90 shadow-slate-200/50'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            Ranking por Filial
          </h3>
          <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Classificação por maior economia gerada (desvio negativo)</p>
        </div>
      </div>

      {/* Podium Display (Top 3) */}
      <div className="grid grid-cols-3 gap-2.5 my-2">
        {/* 2nd Place */}
        <div className={`border rounded-xl p-2.5 flex flex-col items-center text-center relative mt-3 shadow-md ${
          isDark ? 'bg-slate-800/50 border-slate-700/80' : 'bg-slate-50 border-slate-200'
        }`}>
          <span className={`absolute -top-2.5 px-2 py-0.5 rounded text-[9px] font-mono tabular-nums font-black border ${
            isDark ? 'bg-slate-700 text-slate-100 border-slate-600' : 'bg-slate-200 text-slate-800 border-slate-300'
          }`}>
            2º
          </span>
          <span className={`text-xs font-extrabold mt-1.5 truncate max-w-full ${isDark ? 'text-slate-100' : 'text-slate-900'}`} title={top2.filial}>{top2.filial}</span>
          <span className={`text-xs font-bold font-mono tabular-nums mt-0.5 ${
            top2.desvioVal <= 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')
          }`}>
            {formatCurrency(top2.desvioVal)}
          </span>
          {renderAtingimentoBadge(top2)}
          <span className={`text-[9px] font-mono tabular-nums mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {formatCurrency(top2.realizadoVal)}
          </span>
        </div>

        {/* 1st Place (Gold Highlight) */}
        <div className={`border rounded-xl p-3 flex flex-col items-center text-center relative shadow-lg ${
          isDark ? 'bg-amber-950/20 border-amber-500/50 shadow-amber-950/30' : 'bg-amber-50/80 border-amber-300 shadow-amber-100'
        }`}>
          <span className="absolute -top-3 px-2.5 py-0.5 rounded text-[10px] font-mono tabular-nums font-black bg-amber-500 text-slate-950 border border-amber-400 shadow-sm flex items-center gap-0.5">
            1º
          </span>
          <span className={`text-xs font-black mt-1.5 truncate max-w-full ${isDark ? 'text-amber-200' : 'text-amber-900'}`} title={top1.filial}>{top1.filial}</span>
          <span className={`text-xs font-bold font-mono tabular-nums mt-0.5 ${
            top1.desvioVal <= 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')
          }`}>
            {formatCurrency(top1.desvioVal)}
          </span>
          {renderAtingimentoBadge(top1)}
          <span className={`text-[9px] font-mono tabular-nums mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {formatCurrency(top1.realizadoVal)}
          </span>
        </div>

        {/* 3rd Place */}
        <div className={`border rounded-xl p-2.5 flex flex-col items-center text-center relative mt-3 shadow-md ${
          isDark ? 'bg-slate-800/50 border-amber-800/40' : 'bg-slate-50 border-amber-300/60'
        }`}>
          <span className={`absolute -top-2.5 px-2 py-0.5 rounded text-[9px] font-mono tabular-nums font-black border ${
            isDark ? 'bg-amber-900/80 text-amber-300 border-amber-700/60' : 'bg-amber-100 text-amber-800 border-amber-300'
          }`}>
            3º
          </span>
          <span className={`text-xs font-extrabold mt-1.5 truncate max-w-full ${isDark ? 'text-slate-100' : 'text-slate-900'}`} title={top3.filial}>{top3.filial}</span>
          <span className={`text-xs font-bold font-mono tabular-nums mt-0.5 ${
            top3.desvioVal <= 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')
          }`}>
            {formatCurrency(top3.desvioVal)}
          </span>
          {renderAtingimentoBadge(top3)}
          <span className={`text-[9px] font-mono tabular-nums mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {formatCurrency(top3.realizadoVal)}
          </span>
        </div>
      </div>

      {/* Ranks 4+ */}
      <div className={`flex flex-col gap-1.5 mt-2 pt-2 border-t text-xs ${isDark ? 'border-slate-800/80' : 'border-slate-200'}`}>
        {rest.map((item, idx) => (
          <div
            key={item.filial}
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 transition-colors ${
              isDark ? 'bg-slate-800/30 hover:bg-slate-800/60' : 'bg-slate-50 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className={`text-[10px] font-mono tabular-nums font-bold w-4 shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {idx + 4}º
              </span>
              <span className={`font-extrabold truncate ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{item.filial}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className={`font-mono tabular-nums font-semibold ${
                item.desvioVal <= 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')
              }`}>
                {formatCurrency(item.desvioVal)}
              </span>
              <span
                className={`font-mono tabular-nums font-bold text-[11px] w-12 text-right ${
                  item.atingimentoPct < 100
                    ? isDark ? 'text-emerald-400' : 'text-emerald-600'
                    : item.atingimentoPct === 100
                    ? isDark ? 'text-cyan-300' : 'text-cyan-700'
                    : isDark ? 'text-rose-400' : 'text-rose-600'
                }`}
              >
                {item.atingimentoPct}%
              </span>
              <span className={`font-mono tabular-nums text-[11px] min-w-[75px] text-right ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {formatCurrency(item.realizadoVal)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


