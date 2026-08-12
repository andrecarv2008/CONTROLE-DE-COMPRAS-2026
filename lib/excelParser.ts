export interface AnalyticalRecord {
  id: string;
  month: string;        // 'Jan', 'Fev', ..., 'Dez'
  fullMonth?: string;    // 'Janeiro', 'Fevereiro', ...
  monthIndex: number;   // 0 to 11
  filial: string;       // e.g. 'CD 105'
  medida: string;       // e.g. '275/80 R22,5'
  projetadoUn: number;  // Qtd Projetada
  realizadoUn: number;  // Qtd Realizada
  projetadoPreco?: number; // Preço Médio Projetado
  realizadoPreco?: number; // Preço Médio Realizado
  projetadoGasto?: number; // Gasto Mensal Projetado
  realizadoGasto?: number; // Gasto Mensal Realizado
  precoUnitario: number;  // Preço unitário
}

export const PT_MONTHS = [
  { short: 'Jan', name: 'Janeiro', index: 0, matches: ['jan', 'janeiro', '1', '01'] },
  { short: 'Fev', name: 'Fevereiro', index: 1, matches: ['fev', 'fevereiro', 'feb', 'february', '2', '02'] },
  { short: 'Mar', name: 'Março', index: 2, matches: ['mar', 'marco', 'março', 'march', '3', '03'] },
  { short: 'Abr', name: 'Abril', index: 3, matches: ['abr', 'abril', 'apr', 'april', '4', '04'] },
  { short: 'Mai', name: 'Maio', index: 4, matches: ['mai', 'maio', 'may', '5', '05'] },
  { short: 'Jun', name: 'Junho', index: 5, matches: ['jun', 'junho', 'june', '6', '06'] },
  { short: 'Jul', name: 'Julho', index: 6, matches: ['jul', 'julho', 'july', '7', '07'] },
  { short: 'Ago', name: 'Agosto', index: 7, matches: ['ago', 'agosto', 'aug', 'august', '8', '08'] },
  { short: 'Set', name: 'Setembro', index: 8, matches: ['set', 'setembro', 'sep', 'september', '9', '09'] },
  { short: 'Out', name: 'Outubro', index: 9, matches: ['out', 'outubro', 'oct', 'october', '10'] },
  { short: 'Nov', name: 'Novembro', index: 10, matches: ['nov', 'novembro', 'november', '11'] },
  { short: 'Dez', name: 'Dezembro', index: 11, matches: ['dez', 'dezembro', 'dec', 'december', '12'] },
];

/**
 * 1. Normalize Column Header Name
 */
export function normalizeColumnName(col: string): string {
  if (!col) return '';
  return String(col)
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ');
}

/**
 * 2. Parse Brazilian Currency and Numeric Values
 */
export function parseBrazilianNumber(val: any): number {
  if (typeof val === 'number') {
    return isNaN(val) ? 0 : val;
  }
  if (val === null || val === undefined) return 0;

  let str = String(val).trim();
  if (!str || str === '-' || str.toLowerCase() === 'n/a' || str.toLowerCase() === 'null') {
    return 0;
  }

  // Remove R$, currency, spaces
  str = str.replace(/R\$/gi, '').replace(/\s+/g, '').trim();

  if (!str) return 0;

  // Handle Brazilian formatting (e.g. 25.200,00 or 2100,00)
  if (str.includes(',')) {
    str = str.replace(/\./g, '').replace(',', '.');
  } else if (str.includes('.')) {
    const parts = str.split('.');
    if (parts.length > 2) {
      str = parts.join('');
    } else if (parts.length === 2 && parts[1].length === 3 && parts[0].length <= 3) {
      str = parts.join('');
    }
  }

  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

/**
 * 3. Normalize Month representation
 */
export function normalizeMonth(monthVal: any): { shortName: string; name: string; index: number; isTotalRow?: boolean } {
  if (monthVal === null || monthVal === undefined) {
    return { shortName: 'Ago', name: 'Agosto', index: 7, isTotalRow: false };
  }

  const str = String(monthVal)
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (
    str.includes('total') ||
    str.includes('soma') ||
    str.includes('subtotal') ||
    str.includes('acumulado') ||
    str.includes('resumo') ||
    str.includes('media')
  ) {
    return { shortName: 'Ago', name: 'Agosto', index: 7, isTotalRow: true };
  }

  for (const m of PT_MONTHS) {
    if (m.matches.includes(str) || str.startsWith(m.short.toLowerCase())) {
      return { shortName: m.short, name: m.name, index: m.index, isTotalRow: false };
    }
  }

  const num = parseInt(str, 10);
  if (!isNaN(num) && num >= 1 && num <= 12) {
    const m = PT_MONTHS[num - 1];
    return { shortName: m.short, name: m.name, index: m.index, isTotalRow: false };
  }

  return { shortName: 'Ago', name: 'Agosto', index: 7, isTotalRow: false };
}

/**
 * 4. Normalize TIPO column
 */
export function normalizeType(typeVal: any): 'QTD' | 'PRECO' | 'GASTO' | null {
  if (!typeVal) return null;
  const str = normalizeColumnName(String(typeVal));
  if (str.includes('TOTAL') || str.includes('SOMA') || str.includes('SUBTOTAL')) {
    return null;
  }
  if (str.includes('QTD') || str.includes('QUANT') || str.includes('ITEN')) {
    return 'QTD';
  }
  if (str.includes('PRECO') || str.includes('MEDIA') || str.includes('UNIT') || str.includes('MEDIDA DE PRECO')) {
    return 'PRECO';
  }
  if (str.includes('GASTO') || str.includes('VALOR') || str.includes('CUSTO')) {
    return 'GASTO';
  }
  return null;
}

/**
 * Clean Tire Measure Name
 */
export function cleanMeasureName(measureRaw: string): string {
  let m = measureRaw.trim().toUpperCase();
  if (m.includes('275/80') || m.includes('275')) return '275/80 R22,5';
  if (m.includes('295/80') || m.includes('295')) return '295/80 R22,5';
  if (m.includes('215/80') || m.includes('215/81') || m.includes('215/75') || m.includes('215')) return '215/80 R17,5';
  return m;
}

/**
 * 5. Extract Tire Measure column pairs from raw sheet headers
 */
export interface MeasureColumnPair {
  measureRaw: string;
  measureClean: string;
  projColKey: string;
  realColKey: string;
}

export function extractTireMeasures(columns: string[]): MeasureColumnPair[] {
  const map: Record<string, { projKey?: string; realKey?: string }> = {};

  columns.forEach((colKey) => {
    const norm = normalizeColumnName(colKey);

    const isProj = norm.includes('PROJETADO') || norm.includes('PROJ');
    const isReal = norm.includes('REALIZADO') || norm.includes('REAL') || norm.includes('COMPRA');

    if (!isProj && !isReal) return;

    const measurePart = norm
      .replace('PROJETADO', '')
      .replace('PROJ', '')
      .replace('REALIZADO', '')
      .replace('REAL', '')
      .replace('COMPRADO', '')
      .replace('COMPRA', '')
      .trim();

    if (!measurePart) return;

    const measureClean = cleanMeasureName(measurePart);

    if (!map[measureClean]) {
      map[measureClean] = {};
    }

    if (isProj && !map[measureClean].projKey) {
      map[measureClean].projKey = colKey;
    }
    if (isReal && !map[measureClean].realKey) {
      map[measureClean].realKey = colKey;
    }
  });

  const pairs: MeasureColumnPair[] = [];
  Object.keys(map).forEach((mClean) => {
    const item = map[mClean];
    if (item.projKey || item.realKey) {
      pairs.push({
        measureRaw: mClean,
        measureClean: mClean,
        projColKey: item.projKey || '',
        realColKey: item.realKey || '',
      });
    }
  });

  return pairs;
}

/**
 * 6. Validate imported spreadsheet file
 */
export function validateImportedFile(sheetData: any[]): {
  valid: boolean;
  missingColumns: string[];
  errors: string[];
} {
  if (!sheetData || sheetData.length === 0) {
    return {
      valid: false,
      missingColumns: [],
      errors: ['A planilha está vazia ou não contém dados válidos.'],
    };
  }

  const sampleRow = sheetData[0];
  const keys = Object.keys(sampleRow);
  const normKeys = keys.map(normalizeColumnName);

  const hasTipo = normKeys.some((k) => k.includes('TIPO') || k.includes('INDICADOR'));
  const hasMes = normKeys.some((k) => k.includes('MES') || k.includes('MONTH') || k.includes('PERIODO'));
  const hasFilial = normKeys.some((k) => k.includes('FILIAL') || k.includes('CD') || k.includes('UNIDADE'));

  const pairs = extractTireMeasures(keys);

  const missingColumns: string[] = [];
  if (!hasTipo) missingColumns.push('TIPO');
  if (!hasMes) missingColumns.push('MÊS');
  if (!hasFilial) missingColumns.push('FILIAL');
  if (pairs.length === 0) missingColumns.push('COLUNAS PROJETADO / REALIZADO POR MEDIDA');

  if (missingColumns.length > 0) {
    return {
      valid: false,
      missingColumns,
      errors: [
        `Não foi possível processar o arquivo. Colunas obrigatórias não encontradas: ${missingColumns.join(
          ', '
        )}. Verifique o cabeçalho da planilha e tente novamente.`,
      ],
    };
  }

  return { valid: true, missingColumns: [], errors: [] };
}

/**
 * 7. Transform spreadsheet JSON into normalized AnalyticalRecord[]
 */
export function transformSpreadsheetData(sheetData: any[], idPrefix = 'rec-imp'): AnalyticalRecord[] {
  if (!sheetData || sheetData.length === 0) return [];

  const sampleRow = sheetData[0];
  const keys = Object.keys(sampleRow);

  const tipoKey = keys.find((k) => /tipo|indicador/i.test(normalizeColumnName(k))) || keys[0];
  const mesKey = keys.find((k) => /mes|month|periodo/i.test(normalizeColumnName(k))) || keys[1];
  const filialKey = keys.find((k) => /filial|cd|unidade/i.test(normalizeColumnName(k))) || keys[2];

  const measurePairs = extractTireMeasures(keys);

  const aggMap: Record<
    string,
    {
      monthShort: string;
      fullMonth: string;
      monthIndex: number;
      filial: string;
      medida: string;
      projQty: number;
      realQty: number;
      projPrice: number;
      realPrice: number;
      projCost: number;
      realCost: number;
    }
  > = {};

  sheetData.forEach((row) => {
    const rawTipo = row[tipoKey];
    const tipo = normalizeType(rawTipo);
    if (!tipo) return;

    const rawMes = row[mesKey];
    const monthInfo = normalizeMonth(rawMes);
    if (monthInfo.isTotalRow) return;

    let rawFilial = row[filialKey] ? String(row[filialKey]).trim() : 'CD Geral';
    if (!rawFilial) rawFilial = 'CD Geral';

    const filialNorm = rawFilial.toLowerCase();
    if (
      filialNorm.includes('total') ||
      filialNorm.includes('soma') ||
      filialNorm.includes('subtotal') ||
      filialNorm.includes('acumulado') ||
      filialNorm.includes('geral')
    ) {
      return;
    }

    if (!rawFilial.toUpperCase().startsWith('CD') && !isNaN(Number(rawFilial))) {
      rawFilial = `CD ${rawFilial}`;
    }

    measurePairs.forEach((pair) => {
      const projVal = pair.projColKey ? parseBrazilianNumber(row[pair.projColKey]) : 0;
      const realVal = pair.realColKey ? parseBrazilianNumber(row[pair.realColKey]) : 0;

      const mapKey = `${monthInfo.shortName}__${rawFilial}__${pair.measureClean}`;

      if (!aggMap[mapKey]) {
        aggMap[mapKey] = {
          monthShort: monthInfo.shortName,
          fullMonth: monthInfo.name,
          monthIndex: monthInfo.index,
          filial: rawFilial,
          medida: pair.measureClean,
          projQty: 0,
          realQty: 0,
          projPrice: 0,
          realPrice: 0,
          projCost: 0,
          realCost: 0,
        };
      }

      const item = aggMap[mapKey];

      if (tipo === 'QTD') {
        item.projQty += Math.round(projVal);
        item.realQty += Math.round(realVal);
      } else if (tipo === 'PRECO') {
        item.projPrice = projVal > 0 ? projVal : item.projPrice;
        item.realPrice = realVal > 0 ? realVal : item.realPrice;
      } else if (tipo === 'GASTO') {
        item.projCost += projVal;
        item.realCost += realVal;
      }
    });
  });

  const result: AnalyticalRecord[] = [];
  let counter = 1;

  Object.values(aggMap).forEach((item) => {
    let projCost = item.projCost;
    let realCost = item.realCost;
    let projPrice = item.projPrice;
    let realPrice = item.realPrice;

    if (projCost === 0 && item.projQty > 0 && projPrice > 0) {
      projCost = item.projQty * projPrice;
    }
    if (realCost === 0 && item.realQty > 0 && realPrice > 0) {
      realCost = item.realQty * realPrice;
    }
    if (projPrice === 0 && item.projQty > 0 && projCost > 0) {
      projPrice = projCost / item.projQty;
    }
    if (realPrice === 0 && item.realQty > 0 && realCost > 0) {
      realPrice = realCost / item.realQty;
    }

    const precoUnitario = realPrice > 0 ? realPrice : projPrice > 0 ? projPrice : 2200;

    if (item.projQty > 0 || item.realQty > 0 || projCost > 0 || realCost > 0) {
      const filialCode = item.filial.replace(/[^a-zA-Z0-9]/g, '');
      const medidaCode = item.medida.replace(/[^a-zA-Z0-9]/g, '');
      result.push({
        id: `${idPrefix}-${item.monthShort}-${filialCode}-${medidaCode}-${counter++}`,
        month: item.monthShort,
        fullMonth: item.fullMonth,
        monthIndex: item.monthIndex,
        filial: item.filial,
        medida: item.medida,
        projetadoUn: item.projQty,
        realizadoUn: item.realQty,
        projetadoPreco: Math.round(projPrice * 100) / 100,
        realizadoPreco: Math.round(realPrice * 100) / 100,
        projetadoGasto: Math.round(projCost * 100) / 100,
        realizadoGasto: Math.round(realCost * 100) / 100,
        precoUnitario: Math.round(precoUnitario * 100) / 100,
      });
    }
  });

  result.sort((a, b) => {
    if (a.monthIndex !== b.monthIndex) return a.monthIndex - b.monthIndex;
    if (a.filial !== b.filial) return a.filial.localeCompare(b.filial);
    return a.medida.localeCompare(b.medida);
  });

  return result;
}

/**
 * Generate default initial reference records matching the Armazém Mateus spreadsheet
 */
export function getDefaultReferenceRecords(): AnalyticalRecord[] {
  const referenceSheet = [
    // AGOSTO
    { TIPO: 'QTD ITENS', MÊS: 'AGOSTO', FILIAL: 'CD 105', 'REALIZADO 275/80': 10, 'PROJETADO 275/80': 10, 'REALIZADO 295/80': 1, 'PROJETADO 295/80': 1, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'MÉDIA DE PREÇO UNID', MÊS: 'AGOSTO', FILIAL: 'CD 105', 'REALIZADO 275/80': 2229.0357, 'PROJETADO 275/80': 2229.0357, 'REALIZADO 295/80': 2709.643, 'PROJETADO 295/80': 2709.643, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'GASTO MENSAL', MÊS: 'AGOSTO', FILIAL: 'CD 105', 'REALIZADO 275/80': 22290.357, 'PROJETADO 275/80': 22290.357, 'REALIZADO 295/80': 2709.643, 'PROJETADO 295/80': 2709.643, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },

    { TIPO: 'QTD ITENS', MÊS: 'AGOSTO', FILIAL: 'CD 109', 'REALIZADO 275/80': 12, 'PROJETADO 275/80': 12, 'REALIZADO 295/80': 1, 'PROJETADO 295/80': 1, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'MÉDIA DE PREÇO UNID', MÊS: 'AGOSTO', FILIAL: 'CD 109', 'REALIZADO 275/80': 2229.0357, 'PROJETADO 275/80': 2229.0357, 'REALIZADO 295/80': 2241.57, 'PROJETADO 295/80': 2241.57, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'GASTO MENSAL', MÊS: 'AGOSTO', FILIAL: 'CD 109', 'REALIZADO 275/80': 26748.4284, 'PROJETADO 275/80': 26748.4284, 'REALIZADO 295/80': 2241.57, 'PROJETADO 295/80': 2241.57, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },

    { TIPO: 'QTD ITENS', MÊS: 'AGOSTO', FILIAL: 'CD 333', 'REALIZADO 275/80': 8, 'PROJETADO 275/80': 8, 'REALIZADO 295/80': 1, 'PROJETADO 295/80': 1, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'MÉDIA DE PREÇO UNID', MÊS: 'AGOSTO', FILIAL: 'CD 333', 'REALIZADO 275/80': 2229.0357, 'PROJETADO 275/80': 2229.0357, 'REALIZADO 295/80': 2993.71, 'PROJETADO 295/80': 2993.71, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'GASTO MENSAL', MÊS: 'AGOSTO', FILIAL: 'CD 333', 'REALIZADO 275/80': 17832.2856, 'PROJETADO 275/80': 17832.2856, 'REALIZADO 295/80': 2993.71, 'PROJETADO 295/80': 2993.71, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },

    { TIPO: 'QTD ITENS', MÊS: 'AGOSTO', FILIAL: 'CD 88', 'REALIZADO 275/80': 17, 'PROJETADO 275/80': 17, 'REALIZADO 295/80': 1, 'PROJETADO 295/80': 1, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'MÉDIA DE PREÇO UNID', MÊS: 'AGOSTO', FILIAL: 'CD 88', 'REALIZADO 275/80': 2229.0357, 'PROJETADO 275/80': 2229.0357, 'REALIZADO 295/80': 3306.39, 'PROJETADO 295/80': 3306.39, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'GASTO MENSAL', MÊS: 'AGOSTO', FILIAL: 'CD 88', 'REALIZADO 275/80': 37893.6069, 'PROJETADO 275/80': 37893.6069, 'REALIZADO 295/80': 3306.39, 'PROJETADO 295/80': 3306.39, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },

    { TIPO: 'QTD ITENS', MÊS: 'AGOSTO', FILIAL: 'CD 60', 'REALIZADO 275/80': 5, 'PROJETADO 275/80': 5, 'REALIZADO 295/80': 1, 'PROJETADO 295/80': 1, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'MÉDIA DE PREÇO UNID', MÊS: 'AGOSTO', FILIAL: 'CD 60', 'REALIZADO 275/80': 2229.0357, 'PROJETADO 275/80': 2229.0357, 'REALIZADO 295/80': 1454.82, 'PROJETADO 295/80': 1454.82, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'GASTO MENSAL', MÊS: 'AGOSTO', FILIAL: 'CD 60', 'REALIZADO 275/80': 11145.1785, 'PROJETADO 275/80': 11145.1785, 'REALIZADO 295/80': 1454.82, 'PROJETADO 295/80': 1454.82, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },

    { TIPO: 'QTD ITENS', MÊS: 'AGOSTO', FILIAL: 'CD 155', 'REALIZADO 275/80': 2, 'PROJETADO 275/80': 2, 'REALIZADO 295/80': 1, 'PROJETADO 295/80': 1, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'MÉDIA DE PREÇO UNID', MÊS: 'AGOSTO', FILIAL: 'CD 155', 'REALIZADO 275/80': 2100.00, 'PROJETADO 275/80': 2100.00, 'REALIZADO 295/80': 291.87, 'PROJETADO 295/80': 291.87, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'GASTO MENSAL', MÊS: 'AGOSTO', FILIAL: 'CD 155', 'REALIZADO 275/80': 4200.00, 'PROJETADO 275/80': 4200.00, 'REALIZADO 295/80': 291.87, 'PROJETADO 295/80': 291.87, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },

    { TIPO: 'QTD ITENS', MÊS: 'AGOSTO', FILIAL: 'CD 119', 'REALIZADO 275/80': 2, 'PROJETADO 275/80': 2, 'REALIZADO 295/80': 0, 'PROJETADO 295/80': 0, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'MÉDIA DE PREÇO UNID', MÊS: 'AGOSTO', FILIAL: 'CD 119', 'REALIZADO 275/80': 2100.00, 'PROJETADO 275/80': 2100.00, 'REALIZADO 295/80': 0, 'PROJETADO 295/80': 0, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
    { TIPO: 'GASTO MENSAL', MÊS: 'AGOSTO', FILIAL: 'CD 119', 'REALIZADO 275/80': 4200.00, 'PROJETADO 275/80': 4200.00, 'REALIZADO 295/80': 0, 'PROJETADO 295/80': 0, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
  ];

  const filiaisList = ['CD 105', 'CD 109', 'CD 333', 'CD 88', 'CD 60', 'CD 155', 'CD 119'];
  const monthNames = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];

  monthNames.forEach((mName, mIdx) => {
    filiaisList.forEach((fName, fIdx) => {
      const q275Proj = 10 + (mIdx % 5) + fIdx;
      const q275Real = mIdx < 7 ? Math.floor(q275Proj * 0.95) : 0;
      const q295Proj = 1 + (mIdx % 2);
      const q295Real = mIdx < 7 ? q295Proj : 0;

      referenceSheet.push(
        { TIPO: 'QTD ITENS', MÊS: mName, FILIAL: fName, 'REALIZADO 275/80': q275Real, 'PROJETADO 275/80': q275Proj, 'REALIZADO 295/80': q295Real, 'PROJETADO 295/80': q295Proj, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 },
        { TIPO: 'MÉDIA DE PREÇO UNID', MÊS: mName, FILIAL: fName, 'REALIZADO 275/80': 2229.04, 'PROJETADO 275/80': 2229.04, 'REALIZADO 295/80': 2709.64, 'PROJETADO 295/80': 2709.64, 'REALIZADO 215/80': 1850, 'PROJETADO 215/80': 1850 },
        { TIPO: 'GASTO MENSAL', MÊS: mName, FILIAL: fName, 'REALIZADO 275/80': q275Real * 2229.04, 'PROJETADO 275/80': q275Proj * 2229.04, 'REALIZADO 295/80': q295Real * 2709.64, 'PROJETADO 295/80': q295Proj * 2709.64, 'REALIZADO 215/80': 0, 'PROJETADO 215/80': 0 }
      );
    });
  });

  return transformSpreadsheetData(referenceSheet, 'ref');
}
