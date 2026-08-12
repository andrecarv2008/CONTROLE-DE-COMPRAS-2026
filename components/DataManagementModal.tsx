'use client';

import React, { useState, useRef } from 'react';
import { PurchaseRecord, MONTHS, FILIAIS, MEDIDAS, formatCurrency, MEDIDA_PRICES } from '@/lib/data';
import { validateImportedFile, transformSpreadsheetData } from '@/lib/excelParser';
import { X, Plus, Trash2, Edit3, Save, RotateCcw, FileText, Upload, FileSpreadsheet, Download, CheckCircle2, AlertCircle, Share2, Link, Check } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useTheme } from '@/context/ThemeContext';

interface DataManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: PurchaseRecord[];
  onSaveRecord: (record: PurchaseRecord) => void;
  onDeleteRecord: (id: string) => void;
  onResetData: () => void;
  onClearAllData?: () => void;
  onImportBatch: (newRecords: PurchaseRecord[], replaceMode: boolean) => void;
  onShareLink?: () => void;
}

export const DataManagementModal: React.FC<DataManagementModalProps> = ({
  isOpen,
  onClose,
  records,
  onSaveRecord,
  onDeleteRecord,
  onResetData,
  onClearAllData,
  onImportBatch,
  onShareLink,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [filterMonth, setFilterMonth] = useState<string>('Ago');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showUploadZone, setShowUploadZone] = useState<boolean>(false);
  const [replaceMode, setReplaceMode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Upload state
  const [parsedPreview, setParsedPreview] = useState<PurchaseRecord[] | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [importSuccessMsg, setImportSuccessMsg] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state for creating or editing
  const [formData, setFormData] = useState<Partial<PurchaseRecord>>({
    month: 'Ago',
    filial: 'CD 105',
    medida: '275/80 R22,5',
    projetadoUn: 10,
    realizadoUn: 10,
    precoUnitario: 2229.04,
  });

  if (!isOpen) return null;

  const filtered = records.filter(
    (r) => (filterMonth === 'Todos' || r.month === filterMonth) && (r.projetadoUn > 0 || r.realizadoUn > 0)
  );

  const startEdit = (rec: PurchaseRecord) => {
    setEditingId(rec.id);
    setFormData({ ...rec });
  };

  const handleCreateNew = () => {
    setEditingId('new');
    setFormData({
      id: `rec-${Date.now()}`,
      month: filterMonth === 'Todos' ? 'Ago' : filterMonth,
      monthIndex: MONTHS.indexOf((filterMonth === 'Todos' ? 'Ago' : filterMonth) as any),
      filial: 'CD 105',
      medida: '275/80 R22,5',
      projetadoUn: 10,
      realizadoUn: 10,
      precoUnitario: 2229.04,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.month || !formData.filial || !formData.medida) return;

    const projUn = Number(formData.projetadoUn) || 0;
    const realUn = Number(formData.realizadoUn) || 0;
    const price = Number(formData.precoUnitario) || 0;

    const recordToSave: PurchaseRecord = {
      id: formData.id || `rec-${Date.now()}`,
      month: formData.month,
      monthIndex: MONTHS.indexOf(formData.month as any),
      filial: formData.filial,
      medida: formData.medida,
      projetadoUn: projUn,
      realizadoUn: realUn,
      precoUnitario: price,
      projetadoPreco: price,
      realizadoPreco: price,
      projetadoGasto: projUn * price,
      realizadoGasto: realUn * price,
    };

    onSaveRecord(recordToSave);
    setEditingId(null);
  };

  // Helper to normalize month names
  const parseMonth = (val: any): string => {
    if (!val) return 'Ago';
    const str = String(val).trim().toLowerCase();
    if (str.startsWith('jan')) return 'Jan';
    if (str.startsWith('fev') || str.startsWith('feb')) return 'Fev';
    if (str.startsWith('mar')) return 'Mar';
    if (str.startsWith('abr') || str.startsWith('apr')) return 'Abr';
    if (str.startsWith('mai') || str.startsWith('may')) return 'Mai';
    if (str.startsWith('jun')) return 'Jun';
    if (str.startsWith('jul')) return 'Jul';
    if (str.startsWith('ago') || str.startsWith('aug')) return 'Ago';
    if (str.startsWith('set') || str.startsWith('sep')) return 'Set';
    if (str.startsWith('out') || str.startsWith('oct')) return 'Out';
    if (str.startsWith('nov')) return 'Nov';
    if (str.startsWith('dez') || str.startsWith('dec')) return 'Dez';
    return 'Ago';
  };

  // Helper to parse numeric values from strings like "R$ 2.229,04"
  const parseNumeric = (val: any): number => {
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    if (!val) return 0;
    const cleaned = String(val)
      .replace(/R\$\s?/gi, '')
      .replace(/\./g, '')
      .replace(',', '.')
      .trim();
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  };

  // Process File Upload (XLS, XLSX, CSV)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setUploadError('');
    setImportSuccessMsg('');
    setParsedPreview(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const buffer = evt.target?.result as ArrayBuffer;
        const workbook = XLSX.read(buffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawJson = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });

        if (!rawJson || rawJson.length === 0) {
          setUploadError('O arquivo selecionado está vazio ou não contém dados válidos.');
          return;
        }

        // Validate spreadsheet schema
        const validation = validateImportedFile(rawJson);
        if (!validation.valid) {
          setUploadError(validation.errors[0]);
          return;
        }

        // Transform data into analytical records
        const newRecords = transformSpreadsheetData(rawJson);

        if (newRecords.length === 0) {
          setUploadError('Nenhum registro de pneus com quantidades ou gastos foi encontrado na planilha.');
        } else {
          setParsedPreview(newRecords);
        }
      } catch (err: any) {
        console.error(err);
        setUploadError('Erro ao ler a planilha. Certifique-se de que é um arquivo válido (.xlsx, .xls ou .csv).');
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleConfirmImport = () => {
    if (!parsedPreview || parsedPreview.length === 0) return;
    onImportBatch(parsedPreview, replaceMode);
    setImportSuccessMsg(`${parsedPreview.length} registros importados com sucesso!`);
    setParsedPreview(null);
    setFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setTimeout(() => {
      setShowUploadZone(false);
      setImportSuccessMsg('');
    }, 2000);
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        Mês: 'Ago',
        Filial: 'CD 105',
        Medida: '275/80 R22,5',
        'Projetado (un)': 10,
        'Realizado (un)': 10,
        'Preço Unitário (R$)': 2229.04,
      },
      {
        Mês: 'Ago',
        Filial: 'CD 105',
        Medida: '295/80 R22,5',
        'Projetado (un)': 1,
        'Realizado (un)': 1,
        'Preço Unitário (R$)': 2709.64,
      },
      {
        Mês: 'Ago',
        Filial: 'CD 109',
        Medida: '275/80 R22,5',
        'Projetado (un)': 12,
        'Realizado (un)': 12,
        'Preço Unitário (R$)': 2229.04,
      },
      {
        Mês: 'Set',
        Filial: 'CD 333',
        Medida: '275/80 R22,5',
        'Projetado (un)': 15,
        'Realizado (un)': 0,
        'Preço Unitário (R$)': 2229.04,
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Modelo_Pneus');
    XLSX.writeFile(wb, 'modelo_importacao_pneus_mateus.xlsx');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className={`${isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'} border rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden transition-colors`}>
        {/* Modal Header */}
        <div className={`p-4 sm:p-5 border-b flex items-center justify-between ${isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'}`}>
          <div className="flex items-center gap-2">
            <FileText className={`w-5 h-5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
            <h2 className="text-lg font-bold">Gestão de Dados & Lançamentos</h2>
          </div>
          <button
            onClick={onClose}
            className={`p-1 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Controls Bar */}
        <div className={`p-4 border-b flex flex-wrap items-center justify-between gap-3 ${isDark ? 'border-slate-800/80 bg-slate-900/50' : 'border-slate-200 bg-slate-100/60'}`}>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Filtrar mês:</span>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className={`text-xs rounded-lg px-2.5 py-1.5 focus:outline-none border ${isDark ? 'bg-slate-800 text-slate-200 border-slate-700' : 'bg-white text-slate-800 border-slate-300'}`}
            >
              <option value="Todos">Todos os meses</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onShareLink && (
              <button
                onClick={() => {
                  onShareLink();
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2500);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                  copiedLink
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : isDark
                    ? 'bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border-cyan-500/40'
                    : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border-cyan-200'
                }`}
                title="Copiar link contendo todas as importações e dados atuais"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white animate-bounce" />
                    <span>Link Copiado!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-cyan-500" />
                    <span>Gerar Link Compartilhável</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={() => setShowUploadZone(!showUploadZone)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                showUploadZone
                  ? isDark ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/50' : 'bg-emerald-100 text-emerald-800 border-emerald-400'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Importar Planilha (XLS/XLSX)</span>
            </button>

            <button
              onClick={onResetData}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700' : 'bg-slate-200 hover:bg-slate-300 text-slate-700 border-slate-300'
              }`}
              title="Restaurar base inicial de demonstração"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
              <span>Restaurar Padrão</span>
            </button>

            {onClearAllData && (
              <button
                onClick={onClearAllData}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  isDark ? 'bg-red-950/40 hover:bg-red-900/60 text-red-300 border-red-800/60' : 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                }`}
                title="Limpar todos os lançamentos do painel"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                <span>Limpar Painel</span>
              </button>
            )}

            <button
              onClick={handleCreateNew}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-md shadow-blue-600/30"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Lançamento</span>
            </button>
          </div>
        </div>

        {/* XLS Upload Drawer / Panel */}
        {showUploadZone && (
          <div className={`p-4 border-b flex flex-col gap-3 ${isDark ? 'bg-slate-950/90 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <Upload className="w-4 h-4" /> Importar Arquivo de Planilha (.xlsx, .xls, .csv)
              </h3>
              <button
                onClick={handleDownloadTemplate}
                className="flex items-center gap-1 text-[11px] text-sky-600 hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300 underline font-medium"
              >
                <Download className="w-3 h-3" />
                Baixar Planilha Modelo (.xlsx)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* File Dropzone */}
              <div className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors relative ${
                isDark ? 'border-slate-700 hover:border-emerald-500/70 bg-slate-900/60' : 'border-slate-300 hover:border-emerald-500 bg-white'
              }`}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <FileSpreadsheet className="w-8 h-8 text-emerald-500 mb-2" />
                <p className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                  {fileName ? fileName : 'Clique ou arraste a planilha aqui'}
                </p>
                <p className={`text-[10px] mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Suporta arquivos Excel (.xlsx, .xls) e CSV
                </p>
              </div>

              {/* Import Options & Summary */}
              <div className={`flex flex-col justify-between rounded-xl p-3 border ${isDark ? 'bg-slate-900/40 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                <div className="flex flex-col gap-2">
                  <span className={`text-[11px] font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Modo de Importação:</span>
                  <div className="flex items-center gap-4 text-xs">
                    <label className={`flex items-center gap-1.5 cursor-pointer ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      <input
                        type="radio"
                        name="importMode"
                        checked={!replaceMode}
                        onChange={() => setReplaceMode(false)}
                        className="text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>Adicionar / Mesclar aos dados atuais</span>
                    </label>
                    <label className={`flex items-center gap-1.5 cursor-pointer ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      <input
                        type="radio"
                        name="importMode"
                        checked={replaceMode}
                        onChange={() => setReplaceMode(true)}
                        className="text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>Substituir base de dados</span>
                    </label>
                  </div>

                  {/* Feedback alerts */}
                  {uploadError && (
                    <div className="flex items-center gap-2 text-rose-500 text-xs mt-1 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 p-2 rounded-lg">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  {importSuccessMsg && (
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs mt-1 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 p-2 rounded-lg font-semibold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{importSuccessMsg}</span>
                    </div>
                  )}

                  {parsedPreview && (
                    <div className={`text-xs p-2 rounded-lg border ${isDark ? 'text-slate-300 bg-slate-800/60 border-slate-700' : 'text-slate-700 bg-slate-50 border-slate-200'}`}>
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">
                        ✓ {parsedPreview.length} registros prontos para importação.
                      </p>
                      <p className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        Total Unidades Projetadas:{' '}
                        <strong className={isDark ? 'text-slate-200' : 'text-slate-800'}>
                          {parsedPreview.reduce((a, c) => a + c.projetadoUn, 0)} un
                        </strong>{' '}
                        | Realizadas:{' '}
                        <strong className={isDark ? 'text-slate-200' : 'text-slate-800'}>
                          {parsedPreview.reduce((a, c) => a + c.realizadoUn, 0)} un
                        </strong>
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 mt-3">
                  <button
                    onClick={() => {
                      setShowUploadZone(false);
                      setParsedPreview(null);
                      setFileName('');
                      setUploadError('');
                    }}
                    className={`px-3 py-1.5 text-xs rounded-lg ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'}`}
                  >
                    Cancelar
                  </button>
                  <button
                    disabled={!parsedPreview || parsedPreview.length === 0}
                    onClick={handleConfirmImport}
                    className={`px-4 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all ${
                      parsedPreview && parsedPreview.length > 0
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30'
                        : isDark ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirmar Importação</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit or Create Form */}
        {editingId && (
          <form onSubmit={handleSave} className={`p-4 border-b grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-3 ${isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <div>
              <label className={`text-[10px] block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mês</label>
              <select
                value={formData.month}
                onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                className={`w-full rounded px-2 py-1 text-xs border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-800'}`}
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`text-[10px] block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Filial</label>
              <select
                value={formData.filial}
                onChange={(e) => setFormData({ ...formData, filial: e.target.value })}
                className={`w-full rounded px-2 py-1 text-xs border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-800'}`}
              >
                {FILIAIS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`text-[10px] block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Medida</label>
              <select
                value={formData.medida}
                onChange={(e) => setFormData({ ...formData, medida: e.target.value })}
                className={`w-full rounded px-2 py-1 text-xs border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-800'}`}
              >
                {MEDIDAS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`text-[10px] block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Proj. (un)</label>
              <input
                type="number"
                min="0"
                value={formData.projetadoUn}
                onChange={(e) => setFormData({ ...formData, projetadoUn: Number(e.target.value) })}
                className={`w-full rounded px-2 py-1 text-xs border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-800'}`}
              />
            </div>

            <div>
              <label className={`text-[10px] block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Realiz. (un)</label>
              <input
                type="number"
                min="0"
                value={formData.realizadoUn}
                onChange={(e) => setFormData({ ...formData, realizadoUn: Number(e.target.value) })}
                className={`w-full rounded px-2 py-1 text-xs border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-800'}`}
              />
            </div>

            <div>
              <label className={`text-[10px] block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Preço Unit. (R$)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.precoUnitario}
                onChange={(e) => setFormData({ ...formData, precoUnitario: Number(e.target.value) })}
                className={`w-full rounded px-2 py-1 text-xs border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-800'}`}
              />
            </div>

            <div className="col-span-1 sm:col-span-3 md:col-span-6 flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className={`px-3 py-1 text-xs rounded ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'}`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1 text-xs rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" />
                Salvar Lançamento
              </button>
            </div>
          </form>
        )}

        {/* Records Table */}
        <div className="flex-1 overflow-y-auto p-4">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b text-[10px] font-bold uppercase tracking-wider ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                <th className="pb-2">Mês</th>
                <th className="pb-2">Filial</th>
                <th className="pb-2">Medida</th>
                <th className="pb-2 text-center">Proj. (un)</th>
                <th className="pb-2 text-center">Realiz. (un)</th>
                <th className="pb-2 text-right">Preço Unit.</th>
                <th className="pb-2 text-right">Total Realizado</th>
                <th className="pb-2 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className={`divide-y font-medium ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
              {filtered.map((r, idx) => {
                const total = r.realizadoUn * r.precoUnitario;
                return (
                  <tr key={r.id ? `${r.id}-${idx}` : `row-${idx}`} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-100/60'}>
                    <td className="py-2.5 font-bold text-sky-600 dark:text-sky-400">{r.month}</td>
                    <td className={`py-2.5 font-extrabold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{r.filial}</td>
                    <td className={`py-2.5 font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{r.medida}</td>
                    <td className={`py-2.5 text-center font-mono tabular-nums ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{r.projetadoUn}</td>
                    <td className="py-2.5 text-center font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">{r.realizadoUn}</td>
                    <td className={`py-2.5 text-right font-mono tabular-nums ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {formatCurrency(r.precoUnitario)}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(total)}
                    </td>

                    <td className="py-2.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => startEdit(r)}
                          className={`p-1 rounded ${isDark ? 'text-slate-400 hover:text-sky-400 hover:bg-slate-800' : 'text-slate-500 hover:text-sky-600 hover:bg-slate-200'}`}
                          title="Editar"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteRecord(r.id)}
                          className={`p-1 rounded ${isDark ? 'text-slate-400 hover:text-rose-400 hover:bg-slate-800' : 'text-slate-500 hover:text-rose-600 hover:bg-slate-200'}`}
                          title="Excluir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    Nenhum lançamento encontrado para este filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Modal Footer */}
        <div className={`p-4 border-t flex justify-end ${isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'}`}>
          <button
            onClick={onClose}
            className={`px-4 py-2 text-xs font-semibold rounded-lg ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

