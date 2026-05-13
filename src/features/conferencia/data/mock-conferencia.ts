import {
  AssetValidationResult,
  ConferenceSession,
  PatrimonyAsset,
  Sector,
} from '@/src/domain/patrimonio/types';
import { summarizeAssets } from '@/src/domain/patrimonio/summarize';

const currentSector: Sector = {
  id: 'setor-2vcrim',
  nome: '2a Vara Criminal de Vitoria',
  sigla: '2VCRIM',
};

const otherSector: Sector = {
  id: 'setor-almox',
  nome: 'Almoxarifado Central',
  sigla: 'ALMOX',
};

const assets: PatrimonyAsset[] = [
  {
    id: 'bem-100234',
    plaqueta: '100234',
    descricao: 'Notebook Dell Latitude 5440',
    situacao: 'Em uso',
    setorAtual: currentSector,
    responsavel: 'Secretaria da unidade',
    status: 'pendente',
  },
  {
    id: 'bem-100251',
    plaqueta: '100251',
    descricao: 'Monitor LED 24 polegadas',
    situacao: 'Em uso',
    setorAtual: currentSector,
    responsavel: 'Gabinete',
    status: 'pendente',
  },
  {
    id: 'bem-100287',
    plaqueta: '100287',
    descricao: 'Impressora multifuncional',
    situacao: 'Em uso',
    setorAtual: currentSector,
    responsavel: 'Secretaria da unidade',
    status: 'pendente',
  },
];

const knownOutsideAsset: PatrimonyAsset = {
  id: 'bem-200145',
  plaqueta: '200145',
  descricao: 'Cadeira ergonomica operacional',
  situacao: 'Em uso',
  setorAtual: otherSector,
  responsavel: 'Almoxarifado',
  status: 'outro_setor',
};

let mockAssets = [...assets];

export async function getMockConferenceSession(): Promise<ConferenceSession> {
  await wait(250);

  return {
    id: 'conf-2026-05-13-2vcrim',
    setor: currentSector,
    usuarioNome: 'Usuario de homologacao',
    iniciadaEm: new Date().toISOString(),
    resumo: summarizeAssets(mockAssets),
    bens: mockAssets,
  };
}

export async function validateMockAsset(plaqueta: string): Promise<AssetValidationResult> {
  await wait(350);

  const normalizedPlaqueta = normalizePlaqueta(plaqueta);
  const asset = mockAssets.find((item) => normalizePlaqueta(item.plaqueta) === normalizedPlaqueta);

  if (asset?.status === 'localizado') {
    return {
      resultado: 'ja_confirmado',
      mensagem: 'Bem ja confirmado anteriormente nesta conferencia.',
      bem: asset,
    };
  }

  if (asset) {
    return {
      resultado: 'localizado',
      mensagem: 'Bem localizado no setor. Confirme a localizacao para atualizar a conferencia.',
      bem: asset,
      podeConfirmar: true,
    };
  }

  if (normalizePlaqueta(knownOutsideAsset.plaqueta) === normalizedPlaqueta) {
    return {
      resultado: 'outro_setor',
      mensagem: 'Bem cadastrado em outro setor no EGap.',
      bem: knownOutsideAsset,
      podeSolicitarTransferencia: true,
    };
  }

  return {
    resultado: 'nao_cadastrado',
    mensagem: 'Bem nao encontrado no sistema.',
    podeSolicitarInclusao: true,
    podeRegistrarObservacao: true,
  };
}

export async function confirmMockAsset(assetId: string): Promise<AssetValidationResult> {
  await wait(250);

  const asset = mockAssets.find((item) => item.id === assetId);

  if (!asset) {
    return {
      resultado: 'nao_cadastrado',
      mensagem: 'Bem nao encontrado na conferencia atual.',
    };
  }

  if (asset.status === 'localizado') {
    return {
      resultado: 'ja_confirmado',
      mensagem: 'Bem ja confirmado anteriormente nesta conferencia.',
      bem: asset,
    };
  }

  const checkedAsset: PatrimonyAsset = {
    ...asset,
    status: 'localizado',
    ultimaConferenciaEm: new Date().toISOString(),
  };

  mockAssets = mockAssets.map((item) => (item.id === checkedAsset.id ? checkedAsset : item));

  return {
    resultado: 'localizado',
    mensagem: 'Localizacao confirmada no setor.',
    bem: checkedAsset,
  };
}

function normalizePlaqueta(value: string) {
  return value.trim().toUpperCase();
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
