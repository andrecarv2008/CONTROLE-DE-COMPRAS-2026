'use client';

import React, { useState } from 'react';
import { Shield, RefreshCw, Database, FileSpreadsheet, Image as ImageIcon, Sun, Moon, Share2, Check } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface HeaderProps {
  lastUpdated: string;
  onRefresh: () => void;
  onOpenDataModal: () => void;
  onExportCSV: () => void;
  onDownloadImage?: () => void;
  isCapturingImage?: boolean;
  onShareLink?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lastUpdated,
  onRefresh,
  onOpenDataModal,
  onExportCSV,
  onDownloadImage,
  isCapturingImage = false,
  onShareLink,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [copied, setCopied] = useState(false);

  const handleShareClick = () => {
    if (onShareLink) {
      onShareLink();
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <header className={`flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b ${isDark ? 'border-slate-800/80' : 'border-slate-200'}`}>
      {/* Title & Brand Logo */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-lg ${
          isDark
            ? 'bg-blue-950/80 border-blue-500/40 text-blue-400 shadow-blue-950/50'
            : 'bg-blue-50 border-blue-200 text-blue-600 shadow-slate-200'
        }`}>
          <Shield className="w-5 h-5 text-cyan-500" />
        </div>
        <div>
          <h1 className={`text-xl md:text-2xl font-black tracking-tight flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Projeção de Compra de Pneus 2026
          </h1>
          <p className={`text-xs font-semibold tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Armazém Mateus <span className={`mx-1 ${isDark ? 'text-slate-600' : 'text-slate-300'}`}>•</span> Gestão de Frota
          </p>
        </div>
      </div>

      {/* Right Controls & Status */}
      <div className="flex items-center flex-wrap gap-2.5 text-xs">
        {/* Live Indicator */}
        <div className={`flex items-center gap-2 border rounded-xl px-3 py-1.5 shadow-inner ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200 text-slate-800 shadow-sm'
        }`}>
          <span className="flex items-center gap-1.5 text-emerald-500 font-extrabold text-[10px] uppercase tracking-widest">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            AO VIVO
          </span>
          <span className={isDark ? 'text-slate-700 font-light' : 'text-slate-300 font-light'}>|</span>
          <span className={`font-mono tabular-nums text-[11px] font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            {lastUpdated}
          </span>
          <button
            onClick={onRefresh}
            title="Atualizar dados"
            className={`${isDark ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-500 hover:text-cyan-600'} transition-colors ml-1 p-0.5 rounded cursor-pointer`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className={`flex items-center gap-1.5 border rounded-xl px-3.5 py-1.5 transition-all font-semibold text-xs cursor-pointer ${
            isDark
              ? 'bg-slate-800/80 hover:bg-slate-700/80 text-amber-300 border-slate-700'
              : 'bg-white hover:bg-slate-50 text-amber-600 border-slate-200 shadow-sm'
          }`}
          title={isDark ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
        >
          {isDark ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>Modo Claro</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-slate-700" />
              <span>Modo Escuro</span>
            </>
          )}
        </button>

        {/* Share Link Action */}
        {onShareLink && (
          <button
            onClick={handleShareClick}
            className={`flex items-center gap-1.5 border rounded-xl px-3.5 py-1.5 transition-all font-semibold text-xs shadow-sm cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white border-emerald-500'
                : isDark
                ? 'bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border-cyan-500/40 hover:border-cyan-400'
                : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border-cyan-200 hover:border-cyan-300'
            }`}
            title="Copiar link com todos os dados e importações inclusos"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-white animate-bounce" />
                <span>Link Copiado!</span>
              </>
            ) : (
              <>
                <Share2 className={`w-3.5 h-3.5 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`} />
                <span>Compartilhar Link</span>
              </>
            )}
          </button>
        )}

        {/* Data Management Action */}
        <button
          onClick={onOpenDataModal}
          className={`flex items-center gap-1.5 border rounded-xl px-3.5 py-1.5 transition-all font-semibold text-xs shadow-sm cursor-pointer ${
            isDark
              ? 'bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border-blue-500/40 hover:border-blue-400'
              : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 hover:border-blue-300'
          }`}
        >
          <Database className={`w-3.5 h-3.5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
          <span>Gestão de Dados</span>
        </button>

        {/* Download Image Action */}
        {onDownloadImage && (
          <button
            onClick={onDownloadImage}
            disabled={isCapturingImage}
            className={`flex items-center gap-1.5 border rounded-xl px-3.5 py-1.5 transition-all font-semibold text-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              isDark
                ? 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border-slate-700'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm'
            }`}
            title="Baixar imagem do painel completo em alta resolução"
          >
            {isCapturingImage ? (
              <RefreshCw className={`w-3.5 h-3.5 animate-spin ${isDark ? 'text-sky-400' : 'text-sky-600'}`} />
            ) : (
              <ImageIcon className={`w-3.5 h-3.5 ${isDark ? 'text-sky-400' : 'text-sky-600'}`} />
            )}
            <span>{isCapturingImage ? 'Capturando...' : 'Baixar Imagem'}</span>
          </button>
        )}

        {/* CSV Export Action */}
        <button
          onClick={onExportCSV}
          className={`flex items-center gap-1.5 border rounded-xl px-3.5 py-1.5 transition-all font-semibold text-xs cursor-pointer ${
            isDark
              ? 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border-slate-700'
              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm'
          }`}
        >
          <FileSpreadsheet className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
          <span>Exportar CSV</span>
        </button>
      </div>
    </header>
  );
};


