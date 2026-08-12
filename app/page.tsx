'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  getInitialRecords,
  calculateDashboardKPIs,
  PurchaseRecord,
  MONTHS,
  FILIAIS,
  MEDIDAS,
} from '@/lib/data';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { Header } from '@/components/Header';
import { FilterBar } from '@/components/FilterBar';
import { VisaoExecutiva } from '@/components/VisaoExecutiva';
import { QuantidadePorMedida } from '@/components/QuantidadePorMedida';
import { DesempenhoPorMedida, DesempenhoMedidaItem } from '@/components/DesempenhoPorMedida';
import { EvolucaoMensalChart, MonthlyTrendData } from '@/components/EvolucaoMensalChart';
import { AtingimentoPorFilial, FilialAtingimentoItem } from '@/components/AtingimentoPorFilial';
import { DistribuicaoMedidaChart, ShareMedidaItem } from '@/components/DistribuicaoMedidaChart';
import { DesempenhoPorFilialTable, FilialDesempenhoRow } from '@/components/DesempenhoPorFilialTable';
import { RankingPorFilial, RankingItem } from '@/components/RankingPorFilial';
import { AtingimentoPorMesChart, MonthlyExecutionItem } from '@/components/AtingimentoPorMesChart';
import { ComparativoFiliais } from '@/components/ComparativoFiliais';
import { DataManagementModal } from '@/components/DataManagementModal';
import { FileSpreadsheet, Upload, RotateCcw, Share2, CheckCircle2, X, Link, Copy } from 'lucide-react';
import { loadDatasetFromUrl, getShareableUrl } from '@/lib/shareUtils';

const LOCAL_STORAGE_KEY = 'pneus_projecao_records_2026';

function sanitizeRecords(recs: PurchaseRecord[]): PurchaseRecord[] {
  return recs
    .filter((r) => {
      if (!r) return false;
      const mLow = (r.medida || '').toLowerCase();
      const fLow = (r.filial || '').toLowerCase();
      const moLow = (r.month || '').toLowerCase();

      // Exclude total/summary rows
      if (fLow.includes('total') || fLow.includes('soma') || moLow.includes('total')) return false;

      // Exclude corrupt 1040 projected phantom rows for 215
      if ((mLow === '215/81' || mLow.includes('215')) && r.projetadoUn === 1040 && r.realizadoUn === 0) {
        return false;
      }
      return true;
    })
    .map((r) => {
      let cleanM = r.medida;
      if (cleanM === '215/81' || cleanM === '215/80' || cleanM === '215') {
        cleanM = '215/80 R17,5';
      }
      return { ...r, medida: cleanM };
    });
}

function ensureUniqueIds(recs: PurchaseRecord[]): PurchaseRecord[] {
  const sanitized = sanitizeRecords(recs);
  const seen = new Set<string>();
  return sanitized.map((r, i) => {
    let id = r.id;
    if (!id || seen.has(id)) {
      id = `rec-${i}-${r.month || ''}-${(r.filial || '').replace(/[^a-zA-Z0-9]/g, '')}-${(r.medida || '').replace(/[^a-zA-Z0-9]/g, '')}`;
      if (seen.has(id)) {
        id = `${id}-${i}`;
      }
    }
    seen.add(id);
    return { ...r, id };
  });
}

function DashboardContent() {
  const { isDark } = useTheme();
  const [records, setRecords] = useState<PurchaseRecord[]>(() => sanitizeRecords(getInitialRecords()));
  const hasMountedRef = useRef<boolean>(false);

  const [selectedMonths, setSelectedMonths] = useState<string[]>(['Todos']);
  const [selectedFiliais, setSelectedFiliais] = useState<string[]>(['Todas']);
  const [selectedMedidas, setSelectedMedidas] = useState<string[]>(['Todas']);
  const [lastUpdated, setLastUpdated] = useState<string>('27/06/2026 15:33');
  const [isDataModalOpen, setIsDataModalOpen] = useState<boolean>(false);

  const [sharedBannerMsg, setSharedBannerMsg] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Comparison mode state
  const [isCompareMode, setIsCompareMode] = useState<boolean>(false);
  const [filialA, setFilialA] = useState<string>('CD 88');
  const [filialB, setFilialB] = useState<string>('CD 105');

  // Available branches list
  const availableFiliais = useMemo(() => {
    const set = new Set([...FILIAIS, ...records.map((r) => r.filial)]);
    return Array.from(set).sort();
  }, [records]);

  // Restore records from URL link or localStorage safely after initial mount
  useEffect(() => {
    try {
      // 1. Prioritize dataset passed in shared URL hash/query
      const urlDataset = loadDatasetFromUrl();
      if (urlDataset && urlDataset.length > 0) {
        const unique = ensureUniqueIds(urlDataset);
        requestAnimationFrame(() => {
          setRecords(unique);
          setSharedBannerMsg(`Dados importados e salvos via link compartilhado (${unique.length} registros).`);
        });
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(unique));
        hasMountedRef.current = true;
        return;
      }

      // 2. Otherwise restore from localStorage
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const uniqueParsed = ensureUniqueIds(parsed);
          requestAnimationFrame(() => {
            setRecords(uniqueParsed);
          });
        } else if (Array.isArray(parsed) && parsed.length === 0) {
          requestAnimationFrame(() => {
            setRecords([]);
          });
        }
      } else {
        const initial = getInitialRecords();
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
      }
    } catch (e) {
      console.error('Error loading records from localStorage or URL:', e);
    }
    hasMountedRef.current = true;
  }, []);

  // Persist records to localStorage & sync shareable URL hash
  useEffect(() => {
    if (!hasMountedRef.current) return;
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(records));
      if (typeof window !== 'undefined' && records.length > 0) {
        const shareUrl = getShareableUrl(records);
        window.history.replaceState(null, '', shareUrl);
      }
    } catch (e) {
      console.error('Error saving records to localStorage:', e);
    }
  }, [records]);

  // Handler to copy shareable link with current imported data
  const handleShareLink = () => {
    const shareUrl = getShareableUrl(records);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', shareUrl);
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setShareToast('Link com todos os dados e importações copiado para a área de transferência!');
        setTimeout(() => setShareToast(null), 4000);
      }).catch(() => {
        // Fallback prompt if clipboard API blocked
        window.prompt('Copie o link do painel abaixo:', shareUrl);
      });
    } else {
      window.prompt('Copie o link do painel abaixo:', shareUrl);
    }
  };

  // Filtered dataset according to user selection
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchMonth =
        selectedMonths.includes('Todos') ||
        selectedMonths.length === 0 ||
        selectedMonths.includes(r.month);

      const matchMedida =
        selectedMedidas.includes('Todas') ||
        selectedMedidas.length === 0 ||
        selectedMedidas.includes(r.medida);

      if (isCompareMode) {
        return (r.filial === filialA || r.filial === filialB) && matchMonth && matchMedida;
      }

      const matchFilial =
        selectedFiliais.includes('Todas') ||
        selectedFiliais.length === 0 ||
        selectedFiliais.includes(r.filial);

      return matchMonth && matchFilial && matchMedida;
    });
  }, [records, selectedMonths, selectedFiliais, selectedMedidas, isCompareMode, filialA, filialB]);

  const recordsA = useMemo(() => {
    return records.filter((r) => {
      const matchMonth =
        selectedMonths.includes('Todos') ||
        selectedMonths.length === 0 ||
        selectedMonths.includes(r.month);
      const matchMedida =
        selectedMedidas.includes('Todas') ||
        selectedMedidas.length === 0 ||
        selectedMedidas.includes(r.medida);
      return r.filial === filialA && matchMonth && matchMedida;
    });
  }, [records, selectedMonths, selectedMedidas, filialA]);

  const recordsB = useMemo(() => {
    return records.filter((r) => {
      const matchMonth =
        selectedMonths.includes('Todos') ||
        selectedMonths.length === 0 ||
        selectedMonths.includes(r.month);
      const matchMedida =
        selectedMedidas.includes('Todas') ||
        selectedMedidas.length === 0 ||
        selectedMedidas.includes(r.medida);
      return r.filial === filialB && matchMonth && matchMedida;
    });
  }, [records, selectedMonths, selectedMedidas, filialB]);

  // Executive KPI Calculations
  const kpis = useMemo(() => calculateDashboardKPIs(filteredRecords), [filteredRecords]);
  const kpisA = useMemo(() => calculateDashboardKPIs(recordsA), [recordsA]);
  const kpisB = useMemo(() => calculateDashboardKPIs(recordsB), [recordsB]);

  // Quantidade de Pneus por Medida gauge data
  const qtyByMedidaData = useMemo(() => {
    const config = [
      {
        medida: '275/80 R22,5',
        ring: 'stroke-[#38bdf8]',
        dot: 'bg-[#38bdf8]',
      },
      {
        medida: '295/80 R22,5',
        ring: 'stroke-[#c084fc]',
        dot: 'bg-[#c084fc]',
      },
      {
        medida: '215/80 R17,5',
        ring: 'stroke-[#334155]',
        dot: 'bg-[#2dd4bf]',
      },
    ];

    const extraMedidas = Array.from(new Set(filteredRecords.map((r) => r.medida))).filter(
      (m) => !config.some((c) => c.medida === m)
    );

    const fullConfig = [
      ...config,
      ...extraMedidas.map((m, i) => ({
        medida: m,
        ring: i % 2 === 0 ? 'stroke-[#f59e0b]' : 'stroke-[#ec4899]',
        dot: i % 2 === 0 ? 'bg-[#f59e0b]' : 'bg-[#ec4899]',
      })),
    ];

    return fullConfig.map((cfg) => {
      const recs = filteredRecords.filter((r) => r.medida === cfg.medida);
      const projUn = recs.reduce((acc, r) => acc + (r.projetadoUn || 0), 0);
      const realUn = recs.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);
      const pctProj = kpis.totalProjetadoUn > 0 ? Math.round((projUn / kpis.totalProjetadoUn) * 100) : 0;
      const pctReal = kpis.totalRealizadoUn > 0 ? Math.round((realUn / kpis.totalRealizadoUn) * 100) : 0;

      return {
        medida: cfg.medida,
        projetadoUn: projUn,
        realizadoUn: realUn,
        percentageProj: pctProj,
        percentageReal: pctReal,
        colorRing: cfg.ring,
        colorDot: cfg.dot,
      };
    });
  }, [filteredRecords, kpis.totalProjetadoUn, kpis.totalRealizadoUn]);

  // Desempenho por Medida table data
  const desempenhoMedidaData = useMemo((): DesempenhoMedidaItem[] => {
    const barColors = ['bg-sky-400', 'bg-purple-400', 'bg-emerald-400', 'bg-amber-400', 'bg-rose-400'];
    const availableMedidas = Array.from(new Set([...MEDIDAS, ...filteredRecords.map((r) => r.medida)]));

    return availableMedidas.map((med, idx) => {
      const recs = filteredRecords.filter((r) => r.medida === med);
      const projUn = recs.reduce((acc, r) => acc + (r.projetadoUn || 0), 0);
      const realUn = recs.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);
      const atingPct = projUn > 0 ? Math.round((realUn / projUn) * 100) : 0;
      const repPct = kpis.totalRealizadoUn > 0 ? Math.round((realUn / kpis.totalRealizadoUn) * 100) : 0;

      return {
        medida: med,
        projetadoUn: projUn,
        realizadoUn: realUn,
        atingimentoPct: atingPct,
        representatividadePct: repPct,
        barColor: barColors[idx % barColors.length],
      };
    });
  }, [filteredRecords, kpis.totalRealizadoUn]);

  // Monthly trend area chart data across the 12 months
  const monthlyTrendData = useMemo((): MonthlyTrendData[] => {
    return MONTHS.map((m) => {
      const recs = records.filter((r) => {
        const matchMedida =
          selectedMedidas.includes('Todas') ||
          selectedMedidas.length === 0 ||
          selectedMedidas.includes(r.medida);

        if (isCompareMode) {
          return (r.filial === filialA || r.filial === filialB) && r.month === m && matchMedida;
        }

        const matchFilial =
          selectedFiliais.includes('Todas') ||
          selectedFiliais.length === 0 ||
          selectedFiliais.includes(r.filial);

        return r.month === m && matchFilial && matchMedida;
      });

      const pVal = recs.reduce(
        (acc, r) => acc + (r.projetadoGasto !== undefined ? r.projetadoGasto : r.projetadoUn * r.precoUnitario),
        0
      );
      const rVal = recs.reduce(
        (acc, r) => acc + (r.realizadoGasto !== undefined ? r.realizadoGasto : r.realizadoUn * r.precoUnitario),
        0
      );

      return {
        month: m,
        projetadoVal: Math.round(pVal),
        realizadoVal: Math.round(rVal),
      };
    });
  }, [records, selectedFiliais, selectedMedidas, isCompareMode, filialA, filialB]);

  // % Atingimento por Filial data
  const atingimentoFilialData = useMemo((): FilialAtingimentoItem[] => {
    const list = isCompareMode ? [filialA, filialB] : availableFiliais;
    return list.map((f) => {
      const recs = filteredRecords.filter((r) => r.filial === f);
      const projUn = recs.reduce((acc, r) => acc + (r.projetadoUn || 0), 0);
      const realUn = recs.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);
      const pct = projUn > 0 ? Math.round((realUn / projUn) * 100) : 0;

      return { filial: f, pct };
    });
  }, [filteredRecords, availableFiliais, isCompareMode, filialA, filialB]);

  // Share of monetary value by tire size donut chart
  const shareMedidaData = useMemo((): ShareMedidaItem[] => {
    const colors = ['#38bdf8', '#c084fc', '#2dd4bf', '#f59e0b', '#ec4899'];
    const availableMedidas = Array.from(new Set([...MEDIDAS, ...filteredRecords.map((r) => r.medida)]));

    return availableMedidas.map((m, idx) => {
      const recs = filteredRecords.filter((r) => r.medida === m);
      const val = recs.reduce(
        (acc, r) => acc + (r.realizadoGasto !== undefined ? r.realizadoGasto : r.realizadoUn * r.precoUnitario),
        0
      );
      const pct = kpis.totalRealizadoVal > 0 ? Math.round((val / kpis.totalRealizadoVal) * 100) : 0;

      return {
        medida: m,
        valor: val,
        pct,
        color: colors[idx % colors.length],
      };
    });
  }, [filteredRecords, kpis.totalRealizadoVal]);

  // Branch Performance Detailed Table data
  const branchTableData = useMemo((): FilialDesempenhoRow[] => {
    const list = isCompareMode ? [filialA, filialB] : availableFiliais;
    return list.map((f) => {
      const recs = filteredRecords.filter((r) => r.filial === f);
      const projVal = recs.reduce(
        (acc, r) => acc + (r.projetadoGasto !== undefined ? r.projetadoGasto : r.projetadoUn * r.precoUnitario),
        0
      );
      const realVal = recs.reduce(
        (acc, r) => acc + (r.realizadoGasto !== undefined ? r.realizadoGasto : r.realizadoUn * r.precoUnitario),
        0
      );
      const desvio = realVal - projVal;
      const projUn = recs.reduce((acc, r) => acc + (r.projetadoUn || 0), 0);
      const realUn = recs.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);
      const atingPct = projUn > 0 ? Math.round((realUn / projUn) * 100) : 0;

      return {
        filial: f,
        projetadoVal: projVal,
        realizadoVal: realVal,
        desvioVal: desvio,
        atingimentoPct: atingPct,
      };
    });
  }, [filteredRecords, availableFiliais, isCompareMode, filialA, filialB]);

  // Ranking items
  const rankingData = useMemo((): RankingItem[] => {
    return branchTableData.map((b) => ({
      filial: b.filial,
      desvioVal: b.desvioVal,
      atingimentoPct: b.atingimentoPct,
      realizadoVal: b.realizadoVal,
    }));
  }, [branchTableData]);

  // Monthly execution percentage bar chart data
  const monthlyExecutionData = useMemo((): MonthlyExecutionItem[] => {
    return MONTHS.map((m) => {
      const recs = records.filter((r) => {
        const matchMedida =
          selectedMedidas.includes('Todas') ||
          selectedMedidas.length === 0 ||
          selectedMedidas.includes(r.medida);

        if (isCompareMode) {
          return (r.filial === filialA || r.filial === filialB) && r.month === m && matchMedida;
        }

        const matchFilial =
          selectedFiliais.includes('Todas') ||
          selectedFiliais.length === 0 ||
          selectedFiliais.includes(r.filial);

        return r.month === m && matchFilial && matchMedida;
      });

      const projUn = recs.reduce((acc, r) => acc + (r.projetadoUn || 0), 0);
      const realUn = recs.reduce((acc, r) => acc + (r.realizadoUn || 0), 0);
      const pct = projUn > 0 ? Math.round((realUn / projUn) * 100) : 0;

      return { month: m, pct };
    });
  }, [records, selectedFiliais, selectedMedidas, isCompareMode, filialA, filialB]);

  // Handlers for Data Modal
  const handleSaveRecord = (updated: PurchaseRecord) => {
    setRecords((prev) => {
      const exists = prev.some((r) => r.id === updated.id);
      if (exists) {
        return prev.map((r) => (r.id === updated.id ? updated : r));
      }
      return [...prev, updated];
    });
    setLastUpdated(new Date().toLocaleString('pt-BR'));
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    setLastUpdated(new Date().toLocaleString('pt-BR'));
  };

  const handleClearAllData = () => {
    setRecords([]);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify([]));
    } catch (e) {
      console.error('Error clearing localStorage:', e);
    }
    setLastUpdated(new Date().toLocaleString('pt-BR'));
  };

  const handleResetData = () => {
    const initial = ensureUniqueIds(getInitialRecords());
    setRecords(initial);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
    } catch (e) {
      console.error('Error resetting localStorage:', e);
    }
    setSelectedMonth('Ago');
    setSelectedFilial('Todas');
    setSelectedMedida('Todas');
    setIsCompareMode(false);
    setLastUpdated(new Date().toLocaleString('pt-BR'));
  };

  const handleImportBatch = (newRecords: PurchaseRecord[], replaceMode: boolean) => {
    setRecords((prev) => {
      if (replaceMode) {
        return ensureUniqueIds(newRecords);
      }
      return ensureUniqueIds([...prev, ...newRecords]);
    });
    setLastUpdated(new Date().toLocaleString('pt-BR'));
  };

  const dashboardRef = useRef<HTMLDivElement>(null);
  const [isCapturingImage, setIsCapturingImage] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Mês',
      'Filial',
      'Medida',
      'Projetado (un)',
      'Realizado (un)',
      'Preço Projetado (R$)',
      'Preço Realizado (R$)',
      'Gasto Projetado (R$)',
      'Gasto Realizado (R$)',
    ];
    const rows = filteredRecords.map((r) => [
      r.id,
      r.month,
      r.filial,
      r.medida,
      r.projetadoUn,
      r.realizadoUn,
      r.projetadoPreco || r.precoUnitario,
      r.realizadoPreco || r.precoUnitario,
      r.projetadoGasto || r.projetadoUn * r.precoUnitario,
      r.realizadoGasto || r.realizadoUn * r.precoUnitario,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const monthTag = selectedMonths.includes('Todos') ? 'Todos' : selectedMonths.join('_');
    link.setAttribute('download', `projecao_pneus_${monthTag}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadImage = async () => {
    if (!dashboardRef.current || isCapturingImage) return;
    setIsCapturingImage(true);

    try {
      const element = dashboardRef.current;
      let dataUrl: string;
      const bg = isDark ? '#090d16' : '#f8fafc';

      try {
        const { domToPng } = await import('modern-screenshot');
        dataUrl = await domToPng(element, {
          scale: 3,
          backgroundColor: bg,
        });
      } catch (err) {
        console.warn('modern-screenshot failed, falling back to html2canvas:', err);
        const html2canvas = (await import('html2canvas')).default;
        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          backgroundColor: bg,
          logging: false,
        });
        dataUrl = canvas.toDataURL('image/png', 1.0);
      }

      const link = document.createElement('a');
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const filename = `Dashboard_${year}-${month}-${day}_${hours}-${minutes}.png`;

      link.setAttribute('download', filename);
      link.setAttribute('href', dataUrl);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Failed to generate image:', error);
      setToastMessage('Não foi possível gerar a imagem do painel.');
      setTimeout(() => {
        setToastMessage(null);
      }, 4000);
    } finally {
      setIsCapturingImage(false);
    }
  };

  return (
    <div
      ref={dashboardRef}
      className={`min-h-screen p-3 sm:p-5 md:p-6 font-sans flex flex-col gap-5 antialiased transition-colors duration-200 selection:bg-blue-600 selection:text-white ${
        isDark ? 'bg-[#090d16] text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Top Header */}
      <Header
        lastUpdated={lastUpdated}
        onRefresh={() => setLastUpdated(new Date().toLocaleString('pt-BR'))}
        onOpenDataModal={() => setIsDataModalOpen(true)}
        onExportCSV={handleExportCSV}
        onDownloadImage={handleDownloadImage}
        isCapturingImage={isCapturingImage}
        onShareLink={handleShareLink}
      />

      {/* Shared Link Data Loaded Banner */}
      {sharedBannerMsg && (
        <div className={`border rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs shadow-md transition-all ${
          isDark
            ? 'bg-cyan-950/70 border-cyan-500/50 text-cyan-200'
            : 'bg-cyan-50 border-cyan-300 text-cyan-900'
        }`}>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0" />
            <span className="font-semibold">{sharedBannerMsg}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShareLink}
              className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Share2 className="w-3 h-3" />
              <span>Copiar Link para Enviar</span>
            </button>
            <button
              onClick={() => setSharedBannerMsg(null)}
              className="p-1 text-cyan-400 hover:text-cyan-100 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Top Filter Bar with Comparison Toggle */}
      <FilterBar
        selectedMonths={selectedMonths}
        setSelectedMonths={setSelectedMonths}
        selectedFiliais={selectedFiliais}
        setSelectedFiliais={setSelectedFiliais}
        selectedMedidas={selectedMedidas}
        setSelectedMedidas={setSelectedMedidas}
        onClearFilters={() => {
          setSelectedMonths(['Todos']);
          setSelectedFiliais(['Todas']);
          setSelectedMedidas(['Todas']);
          setIsCompareMode(false);
        }}
        isCompareMode={isCompareMode}
        setIsCompareMode={setIsCompareMode}
        filialA={filialA}
        setFilialA={setFilialA}
        filialB={filialB}
        setFilialB={setFilialB}
        availableFiliais={availableFiliais}
      />

      {/* Empty State Banner if records is empty */}
      {records.length === 0 && (
        <div className={`border rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-3 my-1 shadow-2xl ${
          isDark ? 'bg-slate-900/90 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}>
          <div className={`p-3 rounded-full border ${
            isDark ? 'bg-blue-950/50 text-blue-400 border-blue-800/40' : 'bg-blue-50 text-blue-600 border-blue-200'
          }`}>
            <FileSpreadsheet className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold">Painel Limpo - Nenhum Dado Ativo</h3>
          <p className={`text-xs max-w-md leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Todos os lançamentos foram removidos do painel. Você pode importar uma planilha Excel/CSV com os seus lançamentos ou restaurar os dados padrão de demonstração.
          </p>
          <div className="flex items-center gap-3 mt-2 flex-wrap justify-center">
            <button
              onClick={() => setIsDataModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Importar Planilha (XLS/CSV)</span>
            </button>
            <button
              onClick={handleResetData}
              className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors flex items-center gap-2 cursor-pointer ${
                isDark
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
              }`}
            >
              <RotateCcw className="w-4 h-4 text-amber-500" />
              <span>Restaurar Dados Padrão</span>
            </button>
          </div>
        </div>
      )}

      {/* Visão Executiva KPI Cards Row */}
      <VisaoExecutiva
        totalProjetadoVal={kpis.totalProjetadoVal}
        totalProjetadoUn={kpis.totalProjetadoUn}
        totalRealizadoVal={kpis.totalRealizadoVal}
        totalRealizadoUn={kpis.totalRealizadoUn}
        desvioFinanceiro={kpis.desvioFinanceiro}
        atingimentoGeral={kpis.atingimentoGeralVal}
        atingimentoGeralUn={kpis.atingimentoGeralUn}
        precoMedioUnitario={kpis.precoMedioRealizado || kpis.precoMedioProjetado}
        economiaAcumulada={kpis.economiaAcumulada}
        isCompareMode={isCompareMode}
        filialA={filialA}
        filialB={filialB}
        kpisA={kpisA}
        kpisB={kpisB}
      />

      {/* Main Grid Row 1: Line Chart (Evolução Mensal) + Quantidade por Medida */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Gráfico de Linhas (Evolução Mensal) - Primary Focus (7 cols) */}
        <div className="lg:col-span-7 min-h-[280px]">
          <EvolucaoMensalChart data={monthlyTrendData} />
        </div>

        {/* Right: Quantidade de Pneus por Medida (5 cols) */}
        <div className="lg:col-span-5 min-h-[280px]">
          <QuantidadePorMedida data={qtyByMedidaData} />
        </div>
      </div>

      {/* Main Grid Row 2: Desempenho por Medida + % Atingimento Filial + Distribuição por Medida */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Desempenho por Medida Table (5 cols) */}
        <div className="lg:col-span-5 min-h-[260px]">
          <DesempenhoPorMedida
            data={desempenhoMedidaData}
            totalProjetadoUn={kpis.totalProjetadoUn}
            totalRealizadoUn={kpis.totalRealizadoUn}
            totalAtingimentoPct={kpis.atingimentoGeralUn}
          />
        </div>

        {/* Center: % Atingimento por Filial (3 cols) */}
        <div className="lg:col-span-3 min-h-[260px]">
          <AtingimentoPorFilial data={atingimentoFilialData} />
        </div>

        {/* Right: Distribuição por Medida Donut Chart (4 cols) */}
        <div className="lg:col-span-4 min-h-[260px]">
          <DistribuicaoMedidaChart data={shareMedidaData} />
        </div>
      </div>

      {/* Grid Row 3: Comparativo de Filiais Lado a Lado (substitui Dispersão) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-12 min-h-[340px]">
          <ComparativoFiliais
            filialA={filialA}
            setFilialA={setFilialA}
            filialB={filialB}
            setFilialB={setFilialB}
            availableFiliais={availableFiliais}
            records={records}
            selectedMonths={selectedMonths}
            selectedMedidas={selectedMedidas}
            isCompareMode={isCompareMode}
            setIsCompareMode={setIsCompareMode}
          />
        </div>
      </div>

      {/* Bottom Grid Row 4: Desempenho por Filial + Ranking + Atingimento por Mês */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Bottom Left: Desempenho por Filial Table (5 cols) */}
        <div className="lg:col-span-5 min-h-[280px]">
          <DesempenhoPorFilialTable data={branchTableData} />
        </div>

        {/* Bottom Center: Ranking por Filial (4 cols) */}
        <div className="lg:col-span-4 min-h-[280px]">
          <RankingPorFilial data={rankingData} />
        </div>

        {/* Bottom Right: % Atingimento por Mês Chart (3 cols) */}
        <div className="lg:col-span-3 min-h-[280px]">
          <AtingimentoPorMesChart data={monthlyExecutionData} />
        </div>
      </div>

      {/* Footer Signature */}
      <footer className={`mt-4 pt-3 border-t text-center text-[10px] font-mono tracking-wider uppercase flex flex-col sm:flex-row items-center justify-between gap-2 ${
        isDark ? 'border-slate-800/60 text-slate-500' : 'border-slate-300 text-slate-600'
      }`}>
        <span>ARMAZÉM MATEUS • Projeção de Compra de Pneus 2026</span>
        <span>Fonte: Leitura de Planilhas Excel / CSV Importadas</span>
      </footer>

      {/* Data Management Modal */}
      <DataManagementModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        records={records}
        onSaveRecord={handleSaveRecord}
        onDeleteRecord={handleDeleteRecord}
        onResetData={handleResetData}
        onClearAllData={handleClearAllData}
        onImportBatch={handleImportBatch}
        onShareLink={handleShareLink}
      />

      {/* Toast Share Link Notification */}
      {shareToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-cyan-950/95 text-cyan-100 border border-cyan-400/60 rounded-xl px-4 py-3 shadow-2xl flex items-center gap-3 backdrop-blur-md animate-fade-in max-w-md">
          <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
          <span className="text-xs font-semibold leading-relaxed">{shareToast}</span>
          <button
            onClick={() => setShareToast(null)}
            className="text-cyan-400 hover:text-white font-bold ml-1 text-xs cursor-pointer p-0.5"
          >
            ✕
          </button>
        </div>
      )}

      {/* Toast Error Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-950/90 text-rose-200 border border-rose-500/50 rounded-xl px-4 py-3 shadow-2xl flex items-center gap-3 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          <span className="text-xs font-bold">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-rose-400 hover:text-white font-bold ml-2 text-xs"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ThemeProvider>
      <DashboardContent />
    </ThemeProvider>
  );
}

