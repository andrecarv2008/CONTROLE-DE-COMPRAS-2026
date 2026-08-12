import { AnalyticalRecord, getDefaultReferenceRecords } from './excelParser';

export type PurchaseRecord = AnalyticalRecord;

export const MONTHS = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
] as const;

export const FILIAIS = [
  'CD 105',
  'CD 109',
  'CD 333',
  'CD 88',
  'CD 60',
  'CD 155',
  'CD 119'
] as const;

export const MEDIDAS = [
  '275/80 R22,5',
  '295/80 R22,5',
  '215/80 R17,5'
] as const;

// Unit price reference defaults
export const MEDIDA_PRICES: Record<string, number> = {
  '275/80 R22,5': 2229.0357,
  '295/80 R22,5': 2166.3333,
  '215/80 R17,5': 1850.00
};

export function getInitialRecords(): PurchaseRecord[] {
  return getDefaultReferenceRecords();
}

export function calculateDashboardKPIs(records: PurchaseRecord[]) {
  let totalProjetadoVal = 0;
  let totalRealizadoVal = 0;
  let totalProjetadoUn = 0;
  let totalRealizadoUn = 0;

  records.forEach((r) => {
    totalProjetadoUn += r.projetadoUn || 0;
    totalRealizadoUn += r.realizadoUn || 0;

    const projGasto = (r.projetadoGasto !== undefined && r.projetadoGasto > 0)
      ? r.projetadoGasto
      : ((r.projetadoUn || 0) * (r.projetadoPreco || r.precoUnitario || 0));
    const realGasto = (r.realizadoGasto !== undefined && r.realizadoGasto > 0)
      ? r.realizadoGasto
      : ((r.realizadoUn || 0) * (r.realizadoPreco || r.precoUnitario || 0));

    totalProjetadoVal += projGasto;
    totalRealizadoVal += realGasto;
  });

  const desvioFinanceiro = totalRealizadoVal - totalProjetadoVal;
  const pctDesvio = totalProjetadoVal > 0 ? ((totalRealizadoVal - totalProjetadoVal) / totalProjetadoVal) * 100 : 0;

  const atingimentoGeralVal = totalProjetadoVal > 0 ? (totalRealizadoVal / totalProjetadoVal) * 100 : 0;
  const atingimentoGeralUn = totalProjetadoUn > 0 ? (totalRealizadoUn / totalProjetadoUn) * 100 : 0;

  const precoMedioProjetado = totalProjetadoUn > 0 ? totalProjetadoVal / totalProjetadoUn : 0;
  const precoMedioRealizado = totalRealizadoUn > 0 ? totalRealizadoVal / totalRealizadoUn : 0;
  const variacaoPreco = precoMedioRealizado - precoMedioProjetado;

  const economiaAcumulada = Math.max(0, totalProjetadoVal - totalRealizadoVal);

  return {
    totalProjetadoVal: Math.round(totalProjetadoVal * 100) / 100,
    totalRealizadoVal: Math.round(totalRealizadoVal * 100) / 100,
    totalProjetadoUn,
    totalRealizadoUn,
    desvioFinanceiro: Math.round(desvioFinanceiro * 100) / 100,
    pctDesvio: Math.round(pctDesvio * 10) / 10,
    atingimentoGeralVal: Math.round(atingimentoGeralVal * 10) / 10,
    atingimentoGeralUn: Math.round(atingimentoGeralUn * 10) / 10,
    precoMedioProjetado: Math.round(precoMedioProjetado * 100) / 100,
    precoMedioRealizado: Math.round(precoMedioRealizado * 100) / 100,
    variacaoPreco: Math.round(variacaoPreco * 100) / 100,
    economiaAcumulada: Math.round(economiaAcumulada * 100) / 100,
  };
}

export function formatCurrency(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCurrencyCompact(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return 'R$ 0,00';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abs >= 1_000_000) {
    const formatted = (abs / 1_000_000).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${sign}R$ ${formatted} Mi`;
  }
  if (abs >= 1_000) {
    const formatted = (abs / 1_000).toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return `${sign}R$ ${formatted} mil`;
  }
  return formatCurrency(value);
}

