'use client';

import React, { useSyncExternalStore } from 'react';
import {
  formatCurrency,
  formatCurrencyCompact,
  PurchaseRecord,
  MEDIDAS,
  MONTHS,
} from '@/lib/data';

const emptySubscribe = () => () => {};
const useIsMounted = () =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { Columns, ArrowRightLeft, TrendingUp, TrendingDown, DollarSign, Package, Percent, Scale } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface ComparativoFiliaisProps {
  filialA: string;
  setFilialA: (f: string) => void;
  filialB: string;
  setFilialB: (f: string) => void;
  availableFiliais: string[];
  records: PurchaseRecord[];
  selectedMonths?: string[];
  selectedMedidas?: string[];
  selectedMonth?: string;
  selectedMedida?: string;
  isCompareMode: boolean;
  setIsCompareMode: (val: boolean) => void;
}

export const ComparativoFiliais: React.FC<ComparativoFiliaisProps> = ({
  filialA,
  setFilialA,
  filialB,
  setFilialB,
  availableFiliais,
  records,
  selectedMonths,
  selectedMedidas,
  selectedMonth,
  selectedMedida,
  isCompareMode,
  setIsCompareMode,
}) => {
  const { isDark } = useTheme();
  const isMounted = useIsMounted();

  const isMatchMonth = (rMonth: string) => {
    if (selectedMonths && selectedMonths.length > 0) {
      return selectedMonths.includes('Todos') || selectedMonths.includes(rMonth);
    }
    return !selectedMonth || selectedMonth === 'Todos' || rMonth === selectedMonth;
  };

  const isMatchMedida = (rMedida: string) => {
    if (selectedMedidas && selectedMedidas.length > 0) {
      return selectedMedidas.includes('Todas') || selectedMedidas.includes(rMedida);
    }
    return !selectedMedida || selectedMedida === 'Todas' || rMedida === selectedMedida;
  };

  // Swap Filial A and Filial B
  const handleSwap = () => {
    const temp = filialA;
    setFilialA(filialB);
    setFilialB(temp);
  };

  // Filter records for Filial A and Filial B
  const recordsA = records.filter((r) => {
    return r.filial === filialA && isMatchMonth(r.month) && isMatchMedida(r.medida);
  });

  const recordsB = records.filter((r) => {
    return r.filial === filialB && isMatchMonth(r.month) && isMatchMedida(r.medida);
  });

  // KPI calculations for Filial A
  const projValA = recordsA.reduce(
    (acc, r) => acc + (r.projetadoGasto !== undefined ? r.projetadoGasto : r.projetadoUn * r.precoUnitario),
    0
  );
  const realValA = recordsA.reduce(
    (acc, r) => acc + (r.realizadoGasto !== undefined ? r.realizadoGasto : r.realizadoUn * r.precoUnitario),
    0
  );
  const projUnA = recordsA.reduce((acc, r) => acc + (r.projetadoUn || 0), 0);
  const realUnA = recordsA.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);
  const desvioValA = realValA - projValA;
  const precoMedioA = realUnA > 0 ? realValA / realUnA : 0;
  const atingimentoPctA = projUnA > 0 ? Math.round((realUnA / projUnA) * 100) : 0;

  // KPI calculations for Filial B
  const projValB = recordsB.reduce(
    (acc, r) => acc + (r.projetadoGasto !== undefined ? r.projetadoGasto : r.projetadoUn * r.precoUnitario),
    0
  );
  const realValB = recordsB.reduce(
    (acc, r) => acc + (r.realizadoGasto !== undefined ? r.realizadoGasto : r.realizadoUn * r.precoUnitario),
    0
  );
  const projUnB = recordsB.reduce((acc, r) => acc + (r.projetadoUn || 0), 0);
  const realUnB = recordsB.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);
  const desvioValB = realValB - projValB;
  const precoMedioB = realUnB > 0 ? realValB / realUnB : 0;
  const atingimentoPctB = projUnB > 0 ? Math.round((realUnB / projUnB) * 100) : 0;

  // Comparative monthly expenditure data across 12 months
  const monthlyComparisonData = MONTHS.map((m) => {
    const recsA = records.filter(
      (r) => r.filial === filialA && r.month === m && isMatchMedida(r.medida)
    );
    const recsB = records.filter(
      (r) => r.filial === filialB && r.month === m && isMatchMedida(r.medida)
    );

    const valA = recsA.reduce(
      (acc, r) => acc + (r.realizadoGasto !== undefined ? r.realizadoGasto : r.realizadoUn * r.precoUnitario),
      0
    );
    const valB = recsB.reduce(
      (acc, r) => acc + (r.realizadoGasto !== undefined ? r.realizadoGasto : r.realizadoUn * r.precoUnitario),
      0
    );

    const unA = recsA.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);
    const unB = recsB.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);

    return {
      month: m,
      valA: Math.round(valA),
      valB: Math.round(valB),
      unA,
      unB,
    };
  });

  // Comparative data by measure
  const allMedidas = Array.from(
    new Set([...MEDIDAS, ...records.map((r) => r.medida)])
  );

  const medidaComparisonData = allMedidas.map((med) => {
    const recsA = recordsA.filter((r) => r.medida === med);
    const recsB = recordsB.filter((r) => r.medida === med);

    const valA = recsA.reduce(
      (acc, r) => acc + (r.realizadoGasto !== undefined ? r.realizadoGasto : r.realizadoUn * r.precoUnitario),
      0
    );
    const valB = recsB.reduce(
      (acc, r) => acc + (r.realizadoGasto !== undefined ? r.realizadoGasto : r.realizadoUn * r.precoUnitario),
      0
    );

    const unA = recsA.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);
    const unB = recsB.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);

    return {
      medida: med,
      valA,
      valB,
      unA,
      unB,
    };
  });

  // Calculate variances
  const valDiff = realValA - realValB;
  const unDiff = realUnA - realUnB;
  const priceDiff = precoMedioA - precoMedioB;
  const priceDiffPct = precoMedioB > 0 ? ((precoMedioA - precoMedioB) / precoMedioB) * 100 : 0;

  return (
    <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col gap-5 shadow-2xl transition-all ${
      isDark ? 'bg-slate-900/90 border-slate-800/90' : 'bg-white border-slate-200/90 shadow-slate-200/50'
    }`}>
      {/* Header & Controls Bar */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 ${
        isDark ? 'border-slate-800/80' : 'border-slate-200'
      }`}>
        <div>
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg border ${
              isDark ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-600'
            }`}>
              <Columns className="w-4 h-4" />
            </div>
            <h2 className={`text-sm sm:text-base font-extrabold uppercase tracking-wider flex items-center gap-2 ${
              isDark ? 'text-slate-100' : 'text-slate-900'
            }`}>
              <span>Comparativo de Filiais Lado a Lado</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
                isDark ? 'bg-blue-500/20 text-blue-300 border-blue-500/40' : 'bg-blue-100 text-blue-700 border-blue-300'
              }`}>
                {isCompareMode ? 'MODO COMPARATIVO ATIVO' : 'PAINEL COMPARATIVO'}
              </span>
            </h2>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Análise detalhada lado a lado de execução orçamentária, volumes e preço médio unitário entre duas filiais.
          </p>
        </div>

        {/* Branch Selectors & Swap */}
        <div className={`flex items-center gap-2 flex-wrap sm:flex-nowrap p-2 rounded-xl border shrink-0 ${
          isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          {/* Filial A selector */}
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shrink-0 ring-2 ring-cyan-400/30"></span>
            <span className={`text-[10px] font-bold uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>A:</span>
            <select
              value={filialA}
              onChange={(e) => setFilialA(e.target.value)}
              className={`border text-xs rounded-lg px-2.5 py-1 font-bold focus:outline-none cursor-pointer min-w-[130px] ${
                isDark ? 'bg-slate-800 text-slate-100 border-slate-700 focus:ring-cyan-500' : 'bg-white text-slate-900 border-slate-300 focus:ring-cyan-600'
              }`}
            >
              {availableFiliais.map((f) => (
                <option key={f} value={f} disabled={f === filialB}>
                  {f} {f === filialA ? '(Selecionada)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <button
            onClick={handleSwap}
            title="Inverter Filial A e Filial B"
            className={`p-1.5 rounded-lg border transition-all shrink-0 ${
              isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700' : 'bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-900 border-slate-300'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
          </button>

          {/* Filial B selector */}
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400 shrink-0 ring-2 ring-purple-400/30"></span>
            <span className={`text-[10px] font-bold uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>B:</span>
            <select
              value={filialB}
              onChange={(e) => setFilialB(e.target.value)}
              className={`border text-xs rounded-lg px-2.5 py-1 font-bold focus:outline-none cursor-pointer min-w-[130px] ${
                isDark ? 'bg-slate-800 text-slate-100 border-slate-700 focus:ring-purple-500' : 'bg-white text-slate-900 border-slate-300 focus:ring-purple-600'
              }`}
            >
              {availableFiliais.map((f) => (
                <option key={f} value={f} disabled={f === filialA}>
                  {f} {f === filialB ? '(Selecionada)' : ''}
                </option>
              ))}
            </select>
          </div>

          {!isCompareMode && (
            <button
              onClick={() => setIsCompareMode(true)}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shrink-0 ml-1"
            >
              Ativar no Painel
            </button>
          )}
        </div>
      </div>

      {/* Side-by-Side KPI Cards Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* KPI 1: Total Realizado (R$) */}
        <div className={`border rounded-xl p-3.5 flex flex-col justify-between ${
          isDark ? 'bg-slate-950/70 border-slate-800/90' : 'bg-slate-50/80 border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}>
              <DollarSign className="w-3 h-3" />
              Total Realizado (R$)
            </span>
            <span className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Filial A vs B</span>
          </div>

          <div className={`grid grid-cols-2 gap-2 my-2 pt-1 border-y py-2 ${
            isDark ? 'border-slate-800/60' : 'border-slate-200'
          }`}>
            {/* Filial A */}
            <div className="flex flex-col">
              <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{filialA}</span>
              <span className={`text-sm font-mono font-black tabular-nums ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                {formatCurrencyCompact(realValA)}
              </span>
              <span className={`text-[9px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Proj: {formatCurrencyCompact(projValA)}
              </span>
            </div>

            {/* Filial B */}
            <div className={`flex flex-col border-l pl-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{filialB}</span>
              <span className={`text-sm font-mono font-black tabular-nums ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                {formatCurrencyCompact(realValB)}
              </span>
              <span className={`text-[9px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Proj: {formatCurrencyCompact(projValB)}
              </span>
            </div>
          </div>

          <div className={`text-[10px] font-mono flex items-center justify-between ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            <span>Diferença:</span>
            <span className={`font-bold ${
              valDiff >= 0 
                ? (isDark ? 'text-cyan-400' : 'text-cyan-600') 
                : (isDark ? 'text-purple-400' : 'text-purple-600')
            }`}>
              {valDiff >= 0 ? `${filialA} +${formatCurrencyCompact(valDiff)}` : `${filialB} +${formatCurrencyCompact(Math.abs(valDiff))}`}
            </span>
          </div>
        </div>

        {/* KPI 2: Volume Comprado (un) */}
        <div className={`border rounded-xl p-3.5 flex flex-col justify-between ${
          isDark ? 'bg-slate-950/70 border-slate-800/90' : 'bg-slate-50/80 border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}>
              <Package className="w-3 h-3" />
              Volume de Pneus (un)
            </span>
            <span className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Filial A vs B</span>
          </div>

          <div className={`grid grid-cols-2 gap-2 my-2 pt-1 border-y py-2 ${
            isDark ? 'border-slate-800/60' : 'border-slate-200'
          }`}>
            {/* Filial A */}
            <div className="flex flex-col">
              <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{filialA}</span>
              <span className={`text-base font-mono font-black tabular-nums ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                {realUnA} <span className={`text-[10px] font-normal ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>un</span>
              </span>
              <span className={`text-[9px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Meta: {projUnA} un
              </span>
            </div>

            {/* Filial B */}
            <div className={`flex flex-col border-l pl-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{filialB}</span>
              <span className={`text-base font-mono font-black tabular-nums ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                {realUnB} <span className={`text-[10px] font-normal ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>un</span>
              </span>
              <span className={`text-[9px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Meta: {projUnB} un
              </span>
            </div>
          </div>

          <div className={`text-[10px] font-mono flex items-center justify-between ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            <span>Diferença:</span>
            <span className={`font-bold ${
              unDiff >= 0 
                ? (isDark ? 'text-cyan-400' : 'text-cyan-600') 
                : (isDark ? 'text-purple-400' : 'text-purple-600')
            }`}>
              {unDiff >= 0 ? `${filialA} +${unDiff} un` : `${filialB} +${Math.abs(unDiff)} un`}
            </span>
          </div>
        </div>

        {/* KPI 3: Preço Médio Unitário */}
        <div className={`border rounded-xl p-3.5 flex flex-col justify-between ${
          isDark ? 'bg-slate-950/70 border-slate-800/90' : 'bg-slate-50/80 border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}>
              <Scale className="w-3 h-3" />
              Preço Médio / Pneu
            </span>
            <span className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Eficiência de Preço</span>
          </div>

          <div className={`grid grid-cols-2 gap-2 my-2 pt-1 border-y py-2 ${
            isDark ? 'border-slate-800/60' : 'border-slate-200'
          }`}>
            {/* Filial A */}
            <div className="flex flex-col">
              <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{filialA}</span>
              <span className={`text-sm font-mono font-black tabular-nums ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                {formatCurrency(precoMedioA)}
              </span>
              <span className={`text-[9px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Custo Unitário</span>
            </div>

            {/* Filial B */}
            <div className={`flex flex-col border-l pl-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{filialB}</span>
              <span className={`text-sm font-mono font-black tabular-nums ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                {formatCurrency(precoMedioB)}
              </span>
              <span className={`text-[9px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Custo Unitário</span>
            </div>
          </div>

          <div className={`text-[10px] font-mono flex items-center justify-between ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            <span>Menor Custo:</span>
            <span className={`font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
              {precoMedioA > 0 && (precoMedioB === 0 || precoMedioA <= precoMedioB)
                ? `${filialA} (${Math.abs(priceDiffPct).toFixed(1)}% mais barata)`
                : `${filialB} (${Math.abs(priceDiffPct).toFixed(1)}% mais barata)`}
            </span>
          </div>
        </div>

        {/* KPI 4: % Atingimento Orçamentário */}
        <div className={`border rounded-xl p-3.5 flex flex-col justify-between ${
          isDark ? 'bg-slate-950/70 border-slate-800/90' : 'bg-slate-50/80 border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}>
              <Percent className="w-3 h-3" />
              % Execução Orçamentária
            </span>
            <span className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Atingimento Meta</span>
          </div>

          <div className={`grid grid-cols-2 gap-2 my-2 pt-1 border-y py-2 ${
            isDark ? 'border-slate-800/60' : 'border-slate-200'
          }`}>
            {/* Filial A */}
            <div className="flex flex-col">
              <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{filialA}</span>
              <span className={`text-base font-mono font-black tabular-nums ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>
                {atingimentoPctA}%
              </span>
              <div className={`w-full h-1 rounded-full mt-1 overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div className={`h-full rounded-full ${isDark ? 'bg-cyan-400' : 'bg-cyan-600'}`} style={{ width: `${Math.min(100, atingimentoPctA)}%` }}></div>
              </div>
            </div>

            {/* Filial B */}
            <div className={`flex flex-col border-l pl-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{filialB}</span>
              <span className={`text-base font-mono font-black tabular-nums ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                {atingimentoPctB}%
              </span>
              <div className={`w-full h-1 rounded-full mt-1 overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div className={`h-full rounded-full ${isDark ? 'bg-purple-400' : 'bg-purple-600'}`} style={{ width: `${Math.min(100, atingimentoPctB)}%` }}></div>
              </div>
            </div>
          </div>

          <div className={`text-[10px] font-mono flex items-center justify-between ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            <span>Desvio Fin.:</span>
            <span className="font-bold">
              <span className={desvioValA <= 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')}>A: {formatCurrencyCompact(desvioValA)}</span>
              {' | '}
              <span className={desvioValB <= 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')}>B: {formatCurrencyCompact(desvioValB)}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Comparative Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Dual Line Chart - Monthly Expenditure Comparison */}
        <div className={`lg:col-span-7 border rounded-xl p-4 flex flex-col justify-between ${
          isDark ? 'bg-slate-950/60 border-slate-800/80' : 'bg-slate-50/80 border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                Evolução Mensal Comparativa (R$)
              </h3>
              <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Gasto realizado mensal de {filialA} vs {filialB}</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <span className={`flex items-center gap-1 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>
                <span className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-cyan-400' : 'bg-cyan-600'}`}></span>
                {filialA}
              </span>
              <span className={`flex items-center gap-1 ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                <span className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-purple-400' : 'bg-purple-600'}`}></span>
                {filialB}
              </span>
            </div>
          </div>

          <div className="w-full h-56 pt-2">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} vertical={false} />
                  <XAxis dataKey="month" stroke={isDark ? '#64748b' : '#94a3b8'} tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis
                    stroke={isDark ? '#64748b' : '#94a3b8'}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 10 }}
                    tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`}
                    axisLine={false}
                    tickLine={false}
                  />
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
                    formatter={(val: any, name: any) => [
                      formatCurrency(Number(val)),
                      name === 'valA' ? filialA : filialB,
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="valA"
                    name="valA"
                    stroke={isDark ? '#38bdf8' : '#0284c7'}
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: isDark ? '#38bdf8' : '#0284c7', strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: isDark ? '#38bdf8' : '#0284c7' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="valB"
                    name="valB"
                    stroke={isDark ? '#c084fc' : '#9333ea'}
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: isDark ? '#c084fc' : '#9333ea', strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: isDark ? '#c084fc' : '#9333ea' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full animate-pulse bg-slate-800/20 rounded-lg" />
            )}
          </div>
        </div>

        {/* Right: Grouped Bar Chart - Spending per Measure */}
        <div className={`lg:col-span-5 border rounded-xl p-4 flex flex-col justify-between ${
          isDark ? 'bg-slate-950/60 border-slate-800/80' : 'bg-slate-50/80 border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                Gasto por Medida de Pneu (R$)
              </h3>
              <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Distribuição por dimensão em cada filial</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <span className={`flex items-center gap-1 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>
                <span className={`w-2.5 h-2.5 rounded-sm ${isDark ? 'bg-cyan-400' : 'bg-cyan-600'}`}></span>
                {filialA}
              </span>
              <span className={`flex items-center gap-1 ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                <span className={`w-2.5 h-2.5 rounded-sm ${isDark ? 'bg-purple-400' : 'bg-purple-600'}`}></span>
                {filialB}
              </span>
            </div>
          </div>

          <div className="w-full h-56 pt-2">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={medidaComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} vertical={false} />
                  <XAxis dataKey="medida" stroke={isDark ? '#64748b' : '#94a3b8'} tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis
                    stroke={isDark ? '#64748b' : '#94a3b8'}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 10 }}
                    tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`}
                    axisLine={false}
                    tickLine={false}
                  />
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
                    formatter={(val: any, name: any) => [
                      formatCurrency(Number(val)),
                      name === 'valA' ? filialA : filialB,
                    ]}
                  />
                  <Bar dataKey="valA" name="valA" fill={isDark ? '#38bdf8' : '#0284c7'} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="valB" name="valB" fill={isDark ? '#c084fc' : '#9333ea'} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full animate-pulse bg-slate-800/20 rounded-lg" />
            )}
          </div>
        </div>
      </div>

      {/* Detailed Side-by-Side Comparison Matrix Table */}
      <div className={`border rounded-xl p-4 ${
        isDark ? 'bg-slate-950/60 border-slate-800/80' : 'bg-slate-50/80 border-slate-200'
      }`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            Matriz Detalhada de Comparação Directa
          </h3>
          <span className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {filialA} vs {filialB}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[10px] uppercase tracking-wider font-semibold ${
                isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
              }`}>
                <th className="py-2 px-3">Métrica de Comparação</th>
                <th className={`py-2 px-3 text-right font-extrabold ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{filialA}</th>
                <th className={`py-2 px-3 text-right font-extrabold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{filialB}</th>
                <th className="py-2 px-3 text-right">Variação Absoluta</th>
                <th className="py-2 px-3 text-center">Status / Vantagem</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-slate-800/50' : 'divide-slate-200'}`}>
              {/* Row 1: Total Realizado */}
              <tr className={isDark ? 'hover:bg-slate-900/40' : 'hover:bg-slate-100/60'}>
                <td className={`py-2.5 px-3 font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Gasto Total Realizado (R$)</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{formatCurrency(realValA)}</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{formatCurrency(realValB)}</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {valDiff >= 0 ? `+${formatCurrency(valDiff)}` : formatCurrency(valDiff)}
                </td>
                <td className="py-2.5 px-3 text-center font-mono text-[11px]">
                  <span className={`px-2 py-0.5 rounded-full font-bold border ${
                    valDiff <= 0 
                      ? (isDark ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' : 'bg-cyan-100 text-cyan-800 border-cyan-300')
                      : (isDark ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-purple-100 text-purple-800 border-purple-300')
                  }`}>
                    {valDiff <= 0 ? `Menor volume R$ em ${filialA}` : `Menor volume R$ em ${filialB}`}
                  </span>
                </td>
              </tr>

              {/* Row 2: Volume Total */}
              <tr className={isDark ? 'hover:bg-slate-900/40' : 'hover:bg-slate-100/60'}>
                <td className={`py-2.5 px-3 font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Volume Total Comprado (un)</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{realUnA} un</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{realUnB} un</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {unDiff >= 0 ? `+${unDiff} un` : `${unDiff} un`}
                </td>
                <td className="py-2.5 px-3 text-center font-mono text-[11px]">
                  <span className={`px-2 py-0.5 rounded-full font-bold border ${
                    unDiff >= 0 
                      ? (isDark ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' : 'bg-cyan-100 text-cyan-800 border-cyan-300')
                      : (isDark ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-purple-100 text-purple-800 border-purple-300')
                  }`}>
                    {unDiff >= 0 ? `Maior volume em ${filialA}` : `Maior volume em ${filialB}`}
                  </span>
                </td>
              </tr>

              {/* Row 3: Preço Médio Unitário */}
              <tr className={isDark ? 'hover:bg-slate-900/40' : 'hover:bg-slate-100/60'}>
                <td className={`py-2.5 px-3 font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Preço Médio por Pneu (R$/un)</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{formatCurrency(precoMedioA)}</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{formatCurrency(precoMedioB)}</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {priceDiff >= 0 ? `+${formatCurrency(priceDiff)}` : formatCurrency(priceDiff)}
                </td>
                <td className="py-2.5 px-3 text-center font-mono text-[11px]">
                  <span className={`px-2 py-0.5 rounded-full font-bold border ${
                    priceDiff <= 0 
                      ? (isDark ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-emerald-100 text-emerald-800 border-emerald-300')
                      : (isDark ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-purple-100 text-purple-800 border-purple-300')
                  }`}>
                    {priceDiff <= 0 ? `Custo un. menor em ${filialA} (-${Math.abs(priceDiffPct).toFixed(1)}%)` : `Custo un. menor em ${filialB} (-${Math.abs(priceDiffPct).toFixed(1)}%)`}
                  </span>
                </td>
              </tr>

              {/* Row 4: Atingimento Orçamentário */}
              <tr className={isDark ? 'hover:bg-slate-900/40' : 'hover:bg-slate-100/60'}>
                <td className={`py-2.5 px-3 font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Taxa de Execução Orçamentária (%)</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{atingimentoPctA}%</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{atingimentoPctB}%</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {atingimentoPctA - atingimentoPctB >= 0 ? `+${atingimentoPctA - atingimentoPctB}%` : `${atingimentoPctA - atingimentoPctB}%`}
                </td>
                <td className="py-2.5 px-3 text-center font-mono text-[11px]">
                  <span className={`px-2 py-0.5 rounded-full font-bold border ${
                    isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-200 text-slate-700 border-slate-300'
                  }`}>
                    {atingimentoPctA > atingimentoPctB ? `Maior execução em ${filialA}` : `Maior execução em ${filialB}`}
                  </span>
                </td>
              </tr>

              {/* Row 5: Desvio Financeiro vs Orçamento */}
              <tr className={isDark ? 'hover:bg-slate-900/40' : 'hover:bg-slate-100/60'}>
                <td className={`py-2.5 px-3 font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Saldo do Orçamento / Desvio (R$)</td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${
                  desvioValA <= 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')
                }`}>
                  {formatCurrency(desvioValA)}
                </td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${
                  desvioValB <= 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')
                }`}>
                  {formatCurrency(desvioValB)}
                </td>
                <td className={`py-2.5 px-3 text-right font-mono font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {formatCurrency(desvioValA - desvioValB)}
                </td>
                <td className="py-2.5 px-3 text-center font-mono text-[11px]">
                  <span className={`px-2 py-0.5 rounded-full font-bold border ${
                    desvioValA <= 0 
                      ? (isDark ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-emerald-100 text-emerald-800 border-emerald-300')
                      : (isDark ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' : 'bg-rose-100 text-rose-800 border-rose-300')
                  }`}>
                    {desvioValA <= desvioValB ? `Economia superior em ${filialA}` : `Economia superior em ${filialB}`}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

