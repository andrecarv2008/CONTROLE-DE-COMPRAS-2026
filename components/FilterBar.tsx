'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MONTHS, FILIAIS, MEDIDAS } from '@/lib/data';
import { RotateCcw, Columns, ArrowRightLeft, ChevronDown, Check, Search, Layers, Building2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface FilterBarProps {
  selectedMonths: string[];
  setSelectedMonths: React.Dispatch<React.SetStateAction<string[]>>;
  selectedFiliais: string[];
  setSelectedFiliais: React.Dispatch<React.SetStateAction<string[]>>;
  selectedMedidas: string[];
  setSelectedMedidas: React.Dispatch<React.SetStateAction<string[]>>;
  onClearFilters: () => void;
  isCompareMode: boolean;
  setIsCompareMode: (val: boolean) => void;
  filialA: string;
  setFilialA: (f: string) => void;
  filialB: string;
  setFilialB: (f: string) => void;
  availableFiliais?: string[];
  availableMedidas?: string[];
}

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedMonths,
  setSelectedMonths,
  selectedFiliais,
  setSelectedFiliais,
  selectedMedidas,
  setSelectedMedidas,
  onClearFilters,
  isCompareMode,
  setIsCompareMode,
  filialA,
  setFilialA,
  filialB,
  setFilialB,
  availableFiliais = FILIAIS as unknown as string[],
  availableMedidas = MEDIDAS as unknown as string[],
}) => {
  const { isDark } = useTheme();

  // Dropdown Open States
  const [isFilialOpen, setIsFilialOpen] = useState(false);
  const [isMedidaOpen, setIsMedidaOpen] = useState(false);
  const [filialSearch, setFilialSearch] = useState('');

  const filialRef = useRef<HTMLDivElement>(null);
  const medidaRef = useRef<HTMLDivElement>(null);

  // Lists
  const filiaisList = Array.from(new Set([...FILIAIS, ...availableFiliais])).sort();
  const medidasList = Array.from(new Set([...MEDIDAS, ...availableMedidas])).sort();

  // Filtered filiais by search input
  const filteredFiliaisList = filiaisList.filter((f) =>
    f.toLowerCase().includes(filialSearch.toLowerCase())
  );

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filialRef.current && !filialRef.current.contains(event.target as Node)) {
        setIsFilialOpen(false);
      }
      if (medidaRef.current && !medidaRef.current.contains(event.target as Node)) {
        setIsMedidaOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Helper checks
  const isAllMonths =
    selectedMonths.includes('Todos') ||
    selectedMonths.length === 0 ||
    selectedMonths.length === MONTHS.length;

  const isAllFiliais =
    selectedFiliais.includes('Todas') ||
    selectedFiliais.length === 0 ||
    selectedFiliais.length === filiaisList.length;

  const isAllMedidas =
    selectedMedidas.includes('Todas') ||
    selectedMedidas.length === 0 ||
    selectedMedidas.length === medidasList.length;

  const isFiltered = !isAllMonths || !isAllFiliais || !isAllMedidas || isCompareMode;

  // Swap Filiais
  const handleSwapFiliais = () => {
    const temp = filialA;
    setFilialA(filialB);
    setFilialB(temp);
  };

  // Month Click Handler
  const handleMonthToggle = (m: string) => {
    if (m === 'Todos') {
      setSelectedMonths(['Todos']);
      return;
    }

    if (isAllMonths) {
      // If currently all are selected, clicking a month selects ONLY that month
      setSelectedMonths([m]);
      return;
    }

    let updated: string[];
    if (selectedMonths.includes(m)) {
      updated = selectedMonths.filter((item) => item !== m);
    } else {
      updated = [...selectedMonths.filter((item) => item !== 'Todos'), m];
    }

    if (updated.length === 0 || updated.length === MONTHS.length) {
      setSelectedMonths(['Todos']);
    } else {
      setSelectedMonths(updated);
    }
  };

  // Filial Toggle Handler
  const handleFilialToggle = (f: string) => {
    if (f === 'Todas') {
      setSelectedFiliais(['Todas']);
      return;
    }

    let currentList = isAllFiliais
      ? [...filiaisList]
      : selectedFiliais.filter((item) => item !== 'Todas');

    let updated: string[];
    if (currentList.includes(f)) {
      updated = currentList.filter((item) => item !== f);
    } else {
      updated = [...currentList, f];
    }

    if (updated.length === 0 || updated.length === filiaisList.length) {
      setSelectedFiliais(['Todas']);
    } else {
      setSelectedFiliais(updated);
    }
  };

  // Medida Toggle Handler
  const handleMedidaToggle = (m: string) => {
    if (m === 'Todas') {
      setSelectedMedidas(['Todas']);
      return;
    }

    let currentList = isAllMedidas
      ? [...medidasList]
      : selectedMedidas.filter((item) => item !== 'Todas');

    let updated: string[];
    if (currentList.includes(m)) {
      updated = currentList.filter((item) => item !== m);
    } else {
      updated = [...currentList, m];
    }

    if (updated.length === 0 || updated.length === medidasList.length) {
      setSelectedMedidas(['Todas']);
    } else {
      setSelectedMedidas(updated);
    }
  };

  // Trigger Button Labels
  const getFilialLabel = () => {
    if (isAllFiliais) return 'Todas as filiais';
    if (selectedFiliais.length === 1) return selectedFiliais[0];
    if (selectedFiliais.length === 2) return `${selectedFiliais[0]}, ${selectedFiliais[1]}`;
    return `${selectedFiliais.length} filiais selecionadas`;
  };

  const getMedidaLabel = () => {
    if (isAllMedidas) return 'Todas as medidas';
    if (selectedMedidas.length === 1) return selectedMedidas[0];
    if (selectedMedidas.length === 2) return `${selectedMedidas[0]}, ${selectedMedidas[1]}`;
    return `${selectedMedidas.length} medidas selecionadas`;
  };

  return (
    <div
      className={`rounded-2xl p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border shadow-lg ${
        isDark ? 'bg-slate-900/80 border-slate-800/90' : 'bg-white border-slate-200/90 shadow-slate-200/50'
      }`}
    >
      {/* Month Tabs */}
      <div className="flex flex-col gap-1.5 min-w-0">
        <div className="flex items-center gap-2 pl-1">
          <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Mês de Referência
          </span>
          {!isAllMonths && (
            <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-full bg-blue-600/20 text-blue-500 dark:text-blue-400 border border-blue-500/30">
              {selectedMonths.length} selecionado{selectedMonths.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1 xl:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => handleMonthToggle('Todos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
              isAllMonths
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400/50'
                : isDark
                ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/60'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 border border-slate-200'
            }`}
          >
            Todos
          </button>
          {MONTHS.map((m) => {
            const isSelected = !isAllMonths && selectedMonths.includes(m);
            return (
              <button
                key={m}
                type="button"
                onClick={() => handleMonthToggle(m)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400/50 ring-1 ring-blue-400/50'
                    : isDark
                    ? 'bg-slate-800/60 text-slate-300 hover:bg-slate-700/80 hover:text-white border border-slate-800'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 border border-slate-200'
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Toggle & Selectors */}
      <div className="flex items-end gap-3 flex-wrap xl:flex-nowrap shrink-0">
        {/* Toggle Mode Switch */}
        <div className="flex flex-col gap-1">
          <label className={`text-[10px] font-bold uppercase tracking-widest pl-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Modo Comparação
          </label>
          <button
            type="button"
            onClick={() => setIsCompareMode(!isCompareMode)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all h-[36px] cursor-pointer ${
              isCompareMode
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400/60 shadow-lg shadow-blue-600/30 ring-1 ring-blue-400/50'
                : isDark
                ? 'bg-slate-800/90 text-slate-300 border-slate-700/80 hover:bg-slate-700 hover:text-white'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            <Columns className={`w-3.5 h-3.5 ${isCompareMode ? 'text-white animate-pulse' : isDark ? 'text-slate-400' : 'text-slate-500'}`} />
            <span>Comparar Filiais</span>
            <span
              className={`w-2 h-2 rounded-full ${
                isCompareMode ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : isDark ? 'bg-slate-500' : 'bg-slate-300'
              }`}
            ></span>
          </button>
        </div>

        {/* Dynamic Filial Selection (Multi-Select Popover or Dual Select in Compare Mode) */}
        {!isCompareMode ? (
          /* Multi-Select Filial Dropdown */
          <div className="flex flex-col gap-1 w-full sm:w-auto relative" ref={filialRef}>
            <label className={`text-[10px] font-bold uppercase tracking-widest pl-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Filial
            </label>
            <button
              type="button"
              onClick={() => setIsFilialOpen(!isFilialOpen)}
              className={`flex items-center justify-between gap-2 text-xs rounded-xl px-3 py-1.5 font-semibold transition-all cursor-pointer min-w-[170px] h-[36px] border ${
                !isAllFiliais
                  ? isDark
                    ? 'bg-slate-800 text-blue-400 border-blue-500/50 ring-1 ring-blue-500/30'
                    : 'bg-blue-50 text-blue-800 border-blue-300 ring-1 ring-blue-300'
                  : isDark
                  ? 'bg-slate-800/90 text-slate-200 border-slate-700/80 hover:bg-slate-700/80'
                  : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-1.5 truncate">
                <Building2 className={`w-3.5 h-3.5 shrink-0 ${!isAllFiliais ? 'text-blue-500' : isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                <span className="truncate">{getFilialLabel()}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {!isAllFiliais && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-600 text-white">
                    {selectedFiliais.length}
                  </span>
                )}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isFilialOpen ? 'rotate-180' : ''}`} />
              </div>
            </button>

            {/* Dropdown Popover */}
            {isFilialOpen && (
              <div
                className={`absolute top-full left-0 mt-1.5 w-64 rounded-2xl p-2.5 border shadow-2xl z-50 flex flex-col gap-2 ${
                  isDark ? 'bg-slate-900 border-slate-700/90 text-slate-100' : 'bg-white border-slate-200 text-slate-800 shadow-slate-300/80'
                }`}
              >
                {/* Header Actions */}
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 dark:border-slate-800 px-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Filiais
                  </span>
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setSelectedFiliais(['Todas'])}
                      className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Marcar Todas
                    </button>
                  </div>
                </div>

                {/* Search Bar */}
                {filiaisList.length > 4 && (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Buscar filial..."
                      value={filialSearch}
                      onChange={(e) => setFilialSearch(e.target.value)}
                      className={`w-full pl-8 pr-2 py-1 text-xs rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                        isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                )}

                {/* Options List */}
                <div className="max-h-48 overflow-y-auto flex flex-col gap-0.5 pr-0.5 custom-scrollbar">
                  {/* "Todas" Option */}
                  <button
                    type="button"
                    onClick={() => handleFilialToggle('Todas')}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left ${
                      isAllFiliais
                        ? 'bg-blue-600 text-white font-bold'
                        : isDark
                        ? 'hover:bg-slate-800 text-slate-300'
                        : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <span>Todas as filiais</span>
                    {isAllFiliais && <Check className="w-3.5 h-3.5" />}
                  </button>

                  {/* Individual Filiais */}
                  {filteredFiliaisList.map((f) => {
                    const isSelected = !isAllFiliais && selectedFiliais.includes(f);
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => handleFilialToggle(f)}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left ${
                          isSelected
                            ? 'bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold border border-blue-500/30'
                            : isDark
                            ? 'hover:bg-slate-800/80 text-slate-300'
                            : 'hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                              isSelected || isAllFiliais
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : isDark
                                ? 'border-slate-600 bg-slate-800'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {(isSelected || isAllFiliais) && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </div>
                          <span>{f}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Dual Filial Select for Side-by-Side Comparison */
          <div
            className={`flex items-end gap-1.5 p-1 rounded-xl border ${
              isDark ? 'bg-slate-950/80 border-blue-500/30' : 'bg-blue-50/80 border-blue-200'
            }`}
          >
            {/* Filial A Select */}
            <div className="flex flex-col gap-0.5">
              <label className="text-[9px] font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 pl-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                Filial A
              </label>
              <select
                value={filialA}
                onChange={(e) => setFilialA(e.target.value)}
                className={`text-xs rounded-lg px-2.5 py-1 font-bold focus:outline-none focus:ring-1 focus:ring-cyan-400 cursor-pointer min-w-[125px] h-[30px] border ${
                  isDark
                    ? 'bg-slate-900 text-cyan-300 border-cyan-500/40'
                    : 'bg-white text-cyan-800 border-cyan-300'
                }`}
              >
                {filiaisList.map((f) => (
                  <option key={f} value={f} disabled={f === filialB}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <button
              type="button"
              onClick={handleSwapFiliais}
              title="Inverter Filiais"
              className={`p-1.5 rounded-lg h-[30px] flex items-center justify-center transition-colors border cursor-pointer ${
                isDark
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-sm'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-blue-500" />
            </button>

            {/* Filial B Select */}
            <div className="flex flex-col gap-0.5">
              <label className="text-[9px] font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400 pl-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                Filial B
              </label>
              <select
                value={filialB}
                onChange={(e) => setFilialB(e.target.value)}
                className={`text-xs rounded-lg px-2.5 py-1 font-bold focus:outline-none focus:ring-1 focus:ring-purple-400 cursor-pointer min-w-[125px] h-[30px] border ${
                  isDark
                    ? 'bg-slate-900 text-purple-300 border-purple-500/40'
                    : 'bg-white text-purple-800 border-purple-300'
                }`}
              >
                {filiaisList.map((f) => (
                  <option key={f} value={f} disabled={f === filialA}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Multi-Select Medida Dropdown */}
        <div className="flex flex-col gap-1 w-full sm:w-auto relative" ref={medidaRef}>
          <label className={`text-[10px] font-bold uppercase tracking-widest pl-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Medida
          </label>
          <button
            type="button"
            onClick={() => setIsMedidaOpen(!isMedidaOpen)}
            className={`flex items-center justify-between gap-2 text-xs rounded-xl px-3 py-1.5 font-semibold transition-all cursor-pointer min-w-[170px] h-[36px] border ${
              !isAllMedidas
                ? isDark
                  ? 'bg-slate-800 text-blue-400 border-blue-500/50 ring-1 ring-blue-500/30'
                  : 'bg-blue-50 text-blue-800 border-blue-300 ring-1 ring-blue-300'
                : isDark
                ? 'bg-slate-800/90 text-slate-200 border-slate-700/80 hover:bg-slate-700/80'
                : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-1.5 truncate">
              <Layers className={`w-3.5 h-3.5 shrink-0 ${!isAllMedidas ? 'text-blue-500' : isDark ? 'text-slate-400' : 'text-slate-500'}`} />
              <span className="truncate">{getMedidaLabel()}</span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {!isAllMedidas && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-600 text-white">
                  {selectedMedidas.length}
                </span>
              )}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMedidaOpen ? 'rotate-180' : ''}`} />
            </div>
          </button>

          {/* Medida Dropdown Popover */}
          {isMedidaOpen && (
            <div
              className={`absolute top-full left-0 mt-1.5 w-60 rounded-2xl p-2.5 border shadow-2xl z-50 flex flex-col gap-2 ${
                isDark ? 'bg-slate-900 border-slate-700/90 text-slate-100' : 'bg-white border-slate-200 text-slate-800 shadow-slate-300/80'
              }`}
            >
              {/* Header Actions */}
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 dark:border-slate-800 px-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Medidas
                </span>
                <div className="flex items-center gap-2 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setSelectedMedidas(['Todas'])}
                    className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Marcar Todas
                  </button>
                </div>
              </div>

              {/* Options List */}
              <div className="max-h-48 overflow-y-auto flex flex-col gap-0.5 pr-0.5 custom-scrollbar">
                {/* "Todas" Option */}
                <button
                  type="button"
                  onClick={() => handleMedidaToggle('Todas')}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left ${
                    isAllMedidas
                      ? 'bg-blue-600 text-white font-bold'
                      : isDark
                      ? 'hover:bg-slate-800 text-slate-300'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <span>Todas as medidas</span>
                  {isAllMedidas && <Check className="w-3.5 h-3.5" />}
                </button>

                {/* Individual Medidas */}
                {medidasList.map((m) => {
                  const isSelected = !isAllMedidas && selectedMedidas.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleMedidaToggle(m)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left ${
                        isSelected
                          ? 'bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold border border-blue-500/30'
                          : isDark
                          ? 'hover:bg-slate-800/80 text-slate-300'
                          : 'hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                            isSelected || isAllMedidas
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : isDark
                              ? 'border-slate-600 bg-slate-800'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {(isSelected || isAllMedidas) && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </div>
                        <span>{m}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Clear Filters Button */}
        <button
          type="button"
          onClick={onClearFilters}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all h-[36px] cursor-pointer ${
            isFiltered
              ? isDark
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600 shadow-sm'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-sm'
              : isDark
              ? 'bg-slate-900/40 text-slate-500 border-slate-800 cursor-default opacity-60'
              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-default opacity-60'
          }`}
          disabled={!isFiltered}
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
          <span>Limpar</span>
        </button>
      </div>
    </div>
  );
};
