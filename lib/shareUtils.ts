import LZString from 'lz-string';
import { PurchaseRecord } from './data';

/**
 * Compresses a PurchaseRecord array into a compact URL-safe string.
 */
export function compressDataset(records: PurchaseRecord[]): string {
  try {
    // Keep essential fields to minimize hash length
    const compactRecords = records.map((r) => ({
      id: r.id,
      m: r.month,
      f: r.filial,
      med: r.medida,
      pu: r.projetadoUn,
      ru: r.realizadoUn,
      p: r.precoUnitario,
      obs: r.observacao || '',
    }));
    const jsonStr = JSON.stringify(compactRecords);
    return LZString.compressToEncodedURIComponent(jsonStr);
  } catch (e) {
    console.error('Error compressing dataset:', e);
    return '';
  }
}

/**
 * Decompresses a URL-encoded string back into PurchaseRecord array.
 */
export function decompressDataset(encoded: string): PurchaseRecord[] | null {
  if (!encoded) return null;
  try {
    const jsonStr = LZString.decompressFromEncodedURIComponent(encoded);
    if (!jsonStr) return null;

    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;

    // Check if format is compact or standard
    const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

    return parsed.map((item: any, idx: number) => {
      // Compact schema
      if ('m' in item && 'f' in item && 'med' in item) {
        const month = item.m || 'Ago';
        const projUn = Number(item.pu) || 0;
        const realUn = Number(item.ru) || 0;
        const price = Number(item.p) || 0;

        return {
          id: item.id || `shared-${idx}-${Date.now()}`,
          month: month,
          monthIndex: MONTHS.indexOf(month as any),
          filial: item.f || 'CD 105',
          medida: item.med || '275/80 R22,5',
          projetadoUn: projUn,
          realizadoUn: realUn,
          precoUnitario: price,
          projetadoPreco: price,
          realizadoPreco: price,
          projetadoGasto: projUn * price,
          realizadoGasto: realUn * price,
          observacao: item.obs || '',
        };
      }

      // Standard PurchaseRecord schema
      const month = item.month || 'Ago';
      const projUn = Number(item.projetadoUn) || 0;
      const realUn = Number(item.realizadoUn) || 0;
      const price = Number(item.precoUnitario || item.precoMedio) || 0;

      return {
        id: item.id || `shared-${idx}-${Date.now()}`,
        month: month,
        monthIndex: MONTHS.indexOf(month as any),
        filial: item.filial || 'CD 105',
        medida: item.medida || '275/80 R22,5',
        projetadoUn: projUn,
        realizadoUn: realUn,
        precoUnitario: price,
        projetadoPreco: price,
        realizadoPreco: price,
        projetadoGasto: projUn * price,
        realizadoGasto: realUn * price,
        status: item.status,
        observacao: item.observacao || '',
      };
    });
  } catch (e) {
    console.error('Error decompressing dataset from URL:', e);
    return null;
  }
}

/**
 * Builds full shareable URL with encoded data hash.
 */
export function getShareableUrl(records: PurchaseRecord[]): string {
  if (typeof window === 'undefined') return '';
  const compressed = compressDataset(records);
  if (!compressed) return window.location.href;
  
  const origin = window.location.origin + window.location.pathname;
  return `${origin}#data=${compressed}`;
}

/**
 * Parses and loads dataset from window URL hash or search params if present.
 */
export function loadDatasetFromUrl(): PurchaseRecord[] | null {
  if (typeof window === 'undefined') return null;

  // 1. Check window.location.hash (#data=...)
  const hash = window.location.hash;
  if (hash && hash.includes('data=')) {
    const match = hash.match(/data=([^&]+)/);
    if (match && match[1]) {
      const decompressed = decompressDataset(match[1]);
      if (decompressed && decompressed.length > 0) {
        return decompressed;
      }
    }
  }

  // 2. Check search params (?data=...)
  const search = window.location.search;
  if (search && search.includes('data=')) {
    const params = new URLSearchParams(search);
    const dataParam = params.get('data');
    if (dataParam) {
      const decompressed = decompressDataset(dataParam);
      if (decompressed && decompressed.length > 0) {
        return decompressed;
      }
    }
  }

  return null;
}
