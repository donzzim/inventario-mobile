import { ConferenceSummary, PatrimonyAsset } from '@/src/domain/patrimonio/types';

export function summarizeAssets(items: PatrimonyAsset[]): ConferenceSummary {
  return {
    total: items.length,
    conferidos: items.filter((item) => item.status === 'conferido').length,
    pendentes: items.filter((item) => item.status === 'pendente').length,
    divergencias: items.filter((item) => item.status === 'divergente').length,
  };
}
