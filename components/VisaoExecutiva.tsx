'use client';

import React from 'react';
import { formatCurrency } from '@/lib/data';
import { useTheme } from '@/context/ThemeContext';

interface KpiData {
  totalProjetadoVal: number;
  totalProjetadoUn: number;
  totalRealizadoVal: number;
  totalRealizadoUn: number;
  desvioFinanceiro: number;
  atingimentoGeralVal: number;
  atingimentoGeralUn?: number;
  precoMedioRealizado: number;
  precoMedioProjetado: number;
  economiaAcumulada: number;
}

interface VisaoExecutivaProps {
  totalProjetadoVal: number;
  totalProjetadoUn: number;
  totalRealizadoVal: number;
  totalRealizadoUn: number;
  desvioFinanceiro: number;
  atingimentoGeral: number;
  atingimentoGeralUn?: number;
  precoMedioUnitario: number;
  economiaAcumulada: number;
  isCompareMode?: boolean;
  filialA?: string;
  filialB?: string;
  kpisA?: KpiData;
  kpisB?: KpiData;
}

export const VisaoExecutiva: React.FC<VisaoExecutivaProps> = ({
  totalProjetadoVal,
  totalProjetadoUn,
  totalRealizadoVal,
  totalRealizadoUn,
  desvioFinanceiro,
  atingimentoGeral,
  atingimentoGeralUn = 0,
  precoMedioUnitario,
  economiaAcumulada,
  isCompareMode = false,
  filialA = 'Filial A',
  filialB = 'Filial B',
  kpisA,
  kpisB,
}) => {
  const { isDark } = useTheme();

  const cardBg = isDark
    ? 'bg-slate-900/90 border-slate-800/80'
    : 'bg-white border-slate-200/90 shadow-slate-200/50 text-slate-900';

  const labelColor = isDark ? 'text-slate-400' : 'text-slate-500';
  const dividerColor = isDark ? 'border-slate-800/80' : 'border-slate-200';
  const subtextColor = isDark ? 'text-slate-200' : 'text-slate-800';

  const unitPneusAtingimento = totalProjetadoUn > 0 ? Math.round((totalRealizadoUn / totalProjetadoUn) * 100) : 0;
  const unitDiff = totalRealizadoUn - totalProjetadoUn;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          <h2 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Visão Executiva & Indicadores Chave
          </h2>
          {isCompareMode && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border animate-pulse ${
              isDark ? 'bg-blue-600/30 text-blue-300 border-blue-500/40' : 'bg-blue-50 text-blue-700 border-blue-300'
            }`}>
              COMPARANDO: <span className={isDark ? 'text-cyan-400' : 'text-cyan-700'}>{filialA}</span> vs <span className={isDark ? 'text-purple-400' : 'text-purple-700'}>{filialB}</span>
            </span>
          )}
        </div>
        <span className={`text-[10px] font-mono tabular-nums px-2 py-0.5 rounded border ${
          isDark ? 'text-slate-400 bg-slate-900/80 border-slate-800' : 'text-slate-600 bg-slate-100 border-slate-200'
        }`}>
          Painel Executivo 2026
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {/* Card 1: TOTAL PROJETADO (R$) */}
        <div className={`${cardBg} border rounded-2xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-sky-500/40 transition-all`}>
          <div className="absolute top-0 left-0 right-0 h-1 bg-sky-500"></div>
          <div>
            <p className={`text-[10px] font-bold uppercase tracking-widest ${labelColor}`}>
              Total Projetado (R$)
            </p>

            {!isCompareMode || !kpisA || !kpisB ? (
              <>
                <p className={`text-base sm:text-lg xl:text-xl font-mono tabular-nums font-black mt-1 tracking-tight truncate ${isDark ? 'text-sky-400' : 'text-sky-600'}`} title={formatCurrency(totalProjetadoVal)}>
                  {formatCurrency(totalProjetadoVal)}
                </p>
                <p className={`text-[10px] font-medium mt-0.5 ${labelColor}`}>
                  Orçamento total orçado
                </p>
              </>
            ) : (
              <div className={`flex flex-col gap-1 mt-1.5 border-t pt-1.5 ${dividerColor}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>{filialA}:</span>
                  <span className={`font-mono font-extrabold ${subtextColor}`}>{formatCurrency(kpisA.totalProjetadoVal)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>{filialB}:</span>
                  <span className={`font-mono font-extrabold ${subtextColor}`}>{formatCurrency(kpisB.totalProjetadoVal)}</span>
                </div>
              </div>
            )}
          </div>
          <div className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] ${dividerColor} ${labelColor}`}>
            <span>Orçamento Geral</span>
            <span className={`font-mono font-bold ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>100%</span>
          </div>
        </div>

        {/* Card 2: TOTAL REALIZADO (R$) */}
        <div className={`${cardBg} border rounded-2xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-emerald-500/40 transition-all`}>
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500"></div>
          <div>
            <p className={`text-[10px] font-bold uppercase tracking-widest ${labelColor}`}>
              Total Realizado (R$)
            </p>

            {!isCompareMode || !kpisA || !kpisB ? (
              <>
                <p className={`text-base sm:text-lg xl:text-xl font-mono tabular-nums font-black mt-1 tracking-tight truncate ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} title={formatCurrency(totalRealizadoVal)}>
                  {formatCurrency(totalRealizadoVal)}
                </p>
                <p className={`text-[10px] font-medium mt-0.5 ${labelColor}`}>
                  Gasto total executado
                </p>
              </>
            ) : (
              <div className={`flex flex-col gap-1 mt-1.5 border-t pt-1.5 ${dividerColor}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>{filialA}:</span>
                  <span className={`font-mono font-extrabold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{formatCurrency(kpisA.totalRealizadoVal)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>{filialB}:</span>
                  <span className={`font-mono font-extrabold ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>{formatCurrency(kpisB.totalRealizadoVal)}</span>
                </div>
              </div>
            )}
          </div>
          <div className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] ${dividerColor} ${labelColor}`}>
            <span>Executado</span>
            <span className={`font-mono font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
              {!isCompareMode
                ? (totalProjetadoVal > 0 ? `${((totalRealizadoVal / totalProjetadoVal) * 100).toFixed(1)}%` : '0%')
                : `${kpisA && kpisB ? (kpisA.totalRealizadoVal >= kpisB.totalRealizadoVal ? filialA : filialB) : ''} maior`}
            </span>
          </div>
        </div>

        {/* Card 3: QUANTIDADE DE PNEUS PROJETADOS */}
        <div className={`${cardBg} border rounded-2xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-sky-500/40 transition-all`}>
          <div className="absolute top-0 left-0 right-0 h-1 bg-sky-500"></div>
          <div>
            <p className={`text-[10px] font-bold uppercase tracking-widest ${labelColor}`}>
              Qtd. Pneus Projetados
            </p>

            {!isCompareMode || !kpisA || !kpisB ? (
              <>
                <p className={`text-base sm:text-lg xl:text-xl font-mono tabular-nums font-black mt-1 tracking-tight truncate ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>
                  {totalProjetadoUn.toLocaleString('pt-BR')} <span className={`text-[10px] font-bold ${labelColor}`}>un</span>
                </p>
                <p className={`text-[10px] font-medium mt-0.5 ${labelColor}`}>
                  Meta de volume orçado
                </p>
              </>
            ) : (
              <div className={`flex flex-col gap-1 mt-1.5 border-t pt-1.5 ${dividerColor}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>{filialA}:</span>
                  <span className={`font-mono font-bold ${subtextColor}`}>{kpisA.totalProjetadoUn.toLocaleString('pt-BR')} un</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>{filialB}:</span>
                  <span className={`font-mono font-bold ${subtextColor}`}>{kpisB.totalProjetadoUn.toLocaleString('pt-BR')} un</span>
                </div>
              </div>
            )}
          </div>
          <div className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] ${dividerColor} ${labelColor}`}>
            <span>Orçado Físico</span>
            <span className={`font-mono font-bold ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>
              {isCompareMode && kpisA && kpisB
                ? `${kpisA.totalProjetadoUn >= kpisB.totalProjetadoUn ? filialA : filialB} +un`
                : '100%'}
            </span>
          </div>
        </div>

        {/* Card 4: QUANTIDADE DE PNEUS REALIZADOS */}
        <div className={`${cardBg} border rounded-2xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-amber-500/40 transition-all`}>
          <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500"></div>
          <div>
            <p className={`text-[10px] font-bold uppercase tracking-widest ${labelColor}`}>
              Qtd. Pneus Realizados
            </p>

            {!isCompareMode || !kpisA || !kpisB ? (
              <>
                <p className={`text-base sm:text-lg xl:text-xl font-mono tabular-nums font-black mt-1 tracking-tight truncate ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                  {totalRealizadoUn.toLocaleString('pt-BR')} <span className={`text-[10px] font-bold ${labelColor}`}>un</span>
                </p>
                <p className={`text-[10px] font-medium mt-0.5 ${labelColor}`}>
                  <span className={`font-mono font-bold ${subtextColor}`}>{unitPneusAtingimento}%</span> atingido ({unitDiff >= 0 ? `+${unitDiff}` : `${unitDiff}`} un vs proj)
                </p>
              </>
            ) : (
              <div className={`flex flex-col gap-1 mt-1.5 border-t pt-1.5 ${dividerColor}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>{filialA}:</span>
                  <span className={`font-mono font-bold ${subtextColor}`}>{kpisA.totalRealizadoUn.toLocaleString('pt-BR')} un</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>{filialB}:</span>
                  <span className={`font-mono font-bold ${subtextColor}`}>{kpisB.totalRealizadoUn.toLocaleString('pt-BR')} un</span>
                </div>
              </div>
            )}
          </div>
          <div className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] ${dividerColor} ${labelColor}`}>
            <span>Atingimento Físico</span>
            <span className={`font-mono font-bold ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
              {isCompareMode && kpisA && kpisB
                ? `${kpisA.totalRealizadoUn >= kpisB.totalRealizadoUn ? filialA : filialB} +un`
                : `${unitPneusAtingimento}%`}
            </span>
          </div>
        </div>

        {/* Card 4: % ATINGIMENTO GERAL */}
        <div className={`${cardBg} border rounded-2xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-lime-500/40 transition-all`}>
          <div className="absolute top-0 left-0 right-0 h-1 bg-lime-500"></div>
          <div>
            <p className={`text-[10px] font-bold uppercase tracking-widest ${labelColor}`}>
              % Atingimento Geral
            </p>

            {!isCompareMode || !kpisA || !kpisB ? (
              <>
                <p className={`text-base sm:text-lg xl:text-xl font-mono tabular-nums font-black mt-1 tracking-tight ${isDark ? 'text-lime-400' : 'text-lime-600'}`}>
                  {Math.round(atingimentoGeral * 10) / 10}%
                </p>
                <div className={`w-full rounded-full h-1.5 mt-2 overflow-hidden border ${isDark ? 'bg-slate-800/90 border-slate-700/50' : 'bg-slate-200 border-slate-300'}`}>
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${isDark ? 'bg-lime-400' : 'bg-lime-600'}`}
                    style={{ width: `${Math.min(100, atingimentoGeral)}%` }}
                  ></div>
                </div>
              </>
            ) : (
              <div className={`flex flex-col gap-1 mt-1.5 border-t pt-1.5 ${dividerColor}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>{filialA}:</span>
                  <span className={`font-mono font-bold ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>{Math.round(kpisA.atingimentoGeralVal * 10) / 10}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>{filialB}:</span>
                  <span className={`font-mono font-bold ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>{Math.round(kpisB.atingimentoGeralVal * 10) / 10}%</span>
                </div>
              </div>
            )}
          </div>
          <div className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] ${dividerColor} ${labelColor}`}>
            <span>Meta de Entrega</span>
            <span className={`font-mono font-bold ${isDark ? 'text-lime-400' : 'text-lime-600'}`}>
              {isCompareMode && kpisA && kpisB
                ? `${(Math.round(Math.abs(kpisA.atingimentoGeralVal - kpisB.atingimentoGeralVal) * 10) / 10)}% diff`
                : `${Math.round(atingimentoGeral * 10) / 10}%`}
            </span>
          </div>
        </div>

        {/* Card 5: PREÇO MÉDIO UNITÁRIO */}
        <div className={`${cardBg} border rounded-2xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-blue-500/40 transition-all`}>
          <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500"></div>
          <div>
            <p className={`text-[10px] font-bold uppercase tracking-widest ${labelColor}`}>
              Preço Médio Unitário
            </p>

            {!isCompareMode || !kpisA || !kpisB ? (
              <>
                <p className={`text-base sm:text-lg xl:text-xl font-mono tabular-nums font-black mt-1 tracking-tight truncate ${isDark ? 'text-blue-400' : 'text-blue-600'}`} title={formatCurrency(precoMedioUnitario)}>
                  {formatCurrency(precoMedioUnitario)}
                </p>
                <p className={`text-[10px] font-medium mt-0.5 ${labelColor}`}>
                  Custo médio por pneu
                </p>
              </>
            ) : (
              <div className={`flex flex-col gap-1 mt-1.5 border-t pt-1.5 ${dividerColor}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>{filialA}:</span>
                  <span className={`font-mono font-bold ${subtextColor}`}>{formatCurrency(kpisA.precoMedioRealizado || kpisA.precoMedioProjetado)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>{filialB}:</span>
                  <span className={`font-mono font-bold ${subtextColor}`}>{formatCurrency(kpisB.precoMedioRealizado || kpisB.precoMedioProjetado)}</span>
                </div>
              </div>
            )}
          </div>
          <div className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] ${dividerColor} ${labelColor}`}>
            <span>Eficiência Pneu</span>
            <span className={`font-mono font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
              {isCompareMode && kpisA && kpisB
                ? ((kpisA.precoMedioRealizado || kpisA.precoMedioProjetado) <= (kpisB.precoMedioRealizado || kpisB.precoMedioProjetado) ? `${filialA} <` : `${filialB} <`)
                : 'R$/Un'}
            </span>
          </div>
        </div>

        {/* Card 6: ECONOMIA ACUMULADA */}
        <div className={`${cardBg} border rounded-2xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-teal-500/40 transition-all`}>
          <div className="absolute top-0 left-0 right-0 h-1 bg-teal-500"></div>
          <div>
            <p className={`text-[10px] font-bold uppercase tracking-widest ${labelColor}`}>
              Economia Acumulada
            </p>

            {!isCompareMode || !kpisA || !kpisB ? (
              <>
                <p className={`text-base sm:text-lg xl:text-xl font-mono tabular-nums font-black mt-1 tracking-tight truncate ${isDark ? 'text-teal-400' : 'text-teal-600'}`} title={formatCurrency(economiaAcumulada)}>
                  {formatCurrency(economiaAcumulada)}
                </p>
                <p className={`text-[10px] font-medium mt-0.5 ${labelColor}`}>
                  Economia em relação ao orçado
                </p>
              </>
            ) : (
              <div className={`flex flex-col gap-1 mt-1.5 border-t pt-1.5 ${dividerColor}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>{filialA}:</span>
                  <span className={`font-mono font-bold ${isDark ? 'text-teal-400' : 'text-teal-600'}`}>{formatCurrency(kpisA.economiaAcumulada)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={`text-[10px] font-extrabold truncate ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>{filialB}:</span>
                  <span className={`font-mono font-bold ${isDark ? 'text-teal-300' : 'text-teal-700'}`}>{formatCurrency(kpisB.economiaAcumulada)}</span>
                </div>
              </div>
            )}
          </div>
          <div className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] ${dividerColor} ${labelColor}`}>
            <span>Economia x Meta</span>
            <span className={`font-mono font-bold ${isDark ? 'text-teal-400' : 'text-teal-600'}`}>
              {!isCompareMode
                ? (totalProjetadoVal > 0 ? `${((economiaAcumulada / totalProjetadoVal) * 100).toFixed(1)}%` : '0%')
                : (kpisA && kpisB ? (kpisA.economiaAcumulada >= kpisB.economiaAcumulada ? filialA : filialB) : 'R$')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

