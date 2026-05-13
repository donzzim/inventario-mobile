import { ConferenceSummary, PatrimonyAsset } from '@/src/domain/patrimonio/types';

export function summarizeAssets(items: PatrimonyAsset[]): ConferenceSummary {
  return {
    total: items.length,
    localizados: items.filter((item) => item.status === 'localizado').length,
    pendentes: items.filter((item) => item.status === 'pendente').length,
    naoLocalizados: items.filter((item) => item.status === 'nao_localizado').length,
    divergencias: items.filter((item) => item.status === 'divergente').length,
    outroSetor: items.filter((item) => item.status === 'outro_setor').length,
  };
}
