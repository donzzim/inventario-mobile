import {
  AssetConferenceStatus,
  AssetValidationResult,
  ConferenceSession,
  ConferenceSummary,
  PatrimonyAsset,
  Sector,
  User,
  ValidationOutcome,
} from '@/src/domain/patrimonio/types';
import { summarizeAssets } from '@/src/domain/patrimonio/summarize';

type ApiRecord = Record<string, unknown>;

const emptySector: Sector = {
  id: '',
  nome: 'Setor nao informado',
  sigla: '',
};

export function mapApiUser(value: unknown): User {
  const record = asRecord(value);
  const setor = mapApiSector(firstValue(record, ['lotacao', 'setor', 'sector']));
  const username = readString(record, ['username', 'login', 'email']);
  const nome = readString(record, ['name', 'nome', 'usuario_nome'], 'Usuario');
  const setorId = readString(record, ['setorId', 'setor_id']) || setor.id || undefined;
  const setorNome = readString(record, ['setorNome', 'setor_nome']) || setor.nome || undefined;

  return {
    id: readString(record, ['id', 'usuario_id', 'user_id']),
    nome,
    name: nome,
    login: username,
    username,
    email: readString(record, ['email']),
    setorId: setorId || undefined,
    setorNome: setorNome || undefined,
    lotacao: setor.id ? setor : undefined,
  };
}

export function mapApiSector(value: unknown): Sector {
  const record = asRecord(value);

  if (!record) {
    return emptySector;
  }

  const nome = readString(record, ['nome', 'name', 'setor_nome', 'setorAtualNome'], emptySector.nome);

  return {
    id: readString(record, ['id', 'setor_id', 'setorAtualId']),
    nome,
    sigla: readString(record, ['sigla', 'codigo', 'unidade'], buildSigla(nome)),
  };
}

export function mapApiAsset(value: unknown, fallbackSector?: Sector): PatrimonyAsset {
  const record = asRecord(value);
  const sectorRaw = firstValue(record, ['setorAtual', 'setor_atual', 'setor', 'sector']);
  const sector = sectorRaw
    ? mapApiSector(sectorRaw)
    : {
        id: readString(record, ['setorAtualId', 'setor_atual_id', 'Setor']) || fallbackSector?.id || '',
        nome:
          readString(record, ['setorAtualNome', 'setor_atual_nome', 'setor_nome']) ||
          fallbackSector?.nome ||
          emptySector.nome,
        sigla: fallbackSector?.sigla ?? '',
      };
  const plaqueta = readString(record, ['plaqueta', 'codigoPatrimonial', 'codigo_patrimonial', 'NumPatrimonio']);

  return {
    id: readString(record, ['id', 'bemId', 'bem_id'], plaqueta),
    plaqueta,
    descricao: readString(record, ['descricao', 'Descricao', 'descricao_bem', 'DescricaoResumidadoBem'], 'Bem patrimonial'),
    situacao: readString(record, ['situacao', 'situacaoBem', 'SituacaoBem']) || undefined,
    setorAtual: sector,
    unidade: readString(record, ['unidade', 'UnidadeJudiciaria']) || undefined,
    complemento: readString(record, ['complemento', 'ComplementoSetor']) || undefined,
    dataIncorporacao: readString(record, ['dataIncorporacao', 'data_incorporacao', 'DatadeIncorporacao']) || undefined,
    valorAquisicao: readOptionalNumber(record, ['valorAquisicao', 'valor_aquisicao', 'ValorAquisicao', 'Valor']),
    responsavel: readString(record, ['responsavel', 'responsavel_nome']) || undefined,
    status: mapApiAssetStatus(readString(record, ['status', 'statusConferencia', 'status_conferencia'])),
    ultimaConferenciaEm:
      readString(record, ['ultimaConferenciaEm', 'ultima_conferencia_em', 'dataLeitura', 'data_leitura']) || undefined,
  };
}

export function mapApiConferenceSession(value: unknown): ConferenceSession {
  const record = asRecord(value);
  const conference = asRecord(firstValue(record, ['conferencia', 'conference', 'session'])) ?? record;
  const userRaw = firstValue(record, ['usuario', 'user']) ?? firstValue(conference, ['usuario', 'user']);
  const setor = mapApiSector(
    firstValue(record, ['setor', 'sector']) ??
      firstValue(conference, ['setor', 'sector']) ??
      firstValue(asRecord(userRaw), ['setor', 'sector'])
  );
  const bens = readArray(firstValue(record, ['bens', 'patrimonios', 'assets', 'itens', 'items']) ?? firstValue(conference, ['bens', 'patrimonios', 'assets', 'itens', 'items']))
    .map((item) => mapApiAsset(item, setor));
  const resumoRaw = asRecord(firstValue(record, ['resumo', 'summary']) ?? firstValue(conference, ['resumo', 'summary']));

  return {
    id: readString(conference, ['id', 'conferenciaId', 'conferencia_id']),
    setor,
    usuarioNome:
      readString(asRecord(userRaw), ['nome', 'name']) ||
      readString(record, ['usuarioNome', 'usuario_nome'], 'Usuario'),
    iniciadaEm: readString(conference, ['iniciadaEm', 'iniciada_em', 'dataInicio', 'data_inicio'], new Date().toISOString()),
    resumo: resumoRaw ? mapApiSummary(resumoRaw, bens) : summarizeAssets(bens),
    bens,
  };
}

export function mapApiValidationResult(value: unknown, fallbackSector?: Sector): AssetValidationResult {
  const record = asRecord(value);
  const bemRaw = firstValue(record, ['bem', 'asset', 'patrimonio', 'item']);
  const outcomeRaw = readString(record, ['resultado', 'status', 'outcome']);
  const bem = bemRaw ? mapApiAsset(bemRaw, fallbackSector) : undefined;

  return {
    resultado: mapApiValidationOutcome(outcomeRaw, bem),
    mensagem: readString(record, ['mensagem', 'message'], 'Leitura processada pela API do EGap.'),
    bem,
    podeConfirmar: readBoolean(record, ['podeConfirmar', 'pode_confirmar', 'allow_confirm']),
    podeSolicitarTransferencia: readBoolean(record, ['podeSolicitarTransferencia', 'pode_solicitar_transferencia']),
    podeSolicitarInclusao: readBoolean(record, ['podeSolicitarInclusao', 'pode_solicitar_inclusao']),
    podeRegistrarObservacao: readBoolean(record, ['podeRegistrarObservacao', 'pode_registrar_observacao']),
  };
}

function mapApiSummary(value: ApiRecord, fallbackItems: PatrimonyAsset[]): ConferenceSummary {
  return {
    total: readNumber(value, ['total', 'totalBens', 'total_bens'], fallbackItems.length),
    localizados: readNumber(value, ['localizados', 'conferidos', 'totalConfirmados', 'total_confirmados']),
    pendentes: readNumber(value, ['pendentes', 'totalPendentes', 'total_pendentes']),
    naoLocalizados: readNumber(value, ['naoLocalizados', 'nao_localizados', 'totalNaoLocalizados', 'total_nao_localizados']),
    divergencias: readNumber(value, ['divergencias', 'totalDivergentes', 'total_divergentes']),
    outroSetor: readNumber(value, ['outroSetor', 'outro_setor', 'totalOutroSetor', 'total_outro_setor']),
  };
}

function mapApiAssetStatus(value: string): AssetConferenceStatus {
  const normalized = normalize(value);

  if (['conferido', 'confirmado', 'localizado'].includes(normalized)) {
    return 'localizado';
  }

  if (normalized === 'nao_localizado') {
    return 'nao_localizado';
  }

  if (['outro_setor', 'fora_do_setor'].includes(normalized)) {
    return 'outro_setor';
  }

  if (normalized === 'nao_cadastrado') {
    return 'nao_cadastrado';
  }

  if (['aguardando_transferencia', 'aguardando_inclusao'].includes(normalized)) {
    return normalized as AssetConferenceStatus;
  }

  if (normalized === 'divergente') {
    return 'divergente';
  }

  return 'pendente';
}

function mapApiValidationOutcome(value: string, bem?: PatrimonyAsset): ValidationOutcome {
  const normalized = normalize(value);

  if (['conferido', 'confirmado', 'localizado'].includes(normalized)) {
    return 'localizado';
  }

  if (['ja_conferido', 'ja_confirmado'].includes(normalized)) {
    return 'ja_confirmado';
  }

  if (['outro_setor', 'fora_do_setor'].includes(normalized)) {
    return 'outro_setor';
  }

  if (['nao_cadastrado', 'nao_encontrado'].includes(normalized)) {
    return 'nao_cadastrado';
  }

  if (normalized === 'divergente') {
    return 'divergente';
  }

  if (bem?.status === 'localizado') {
    return 'localizado';
  }

  return 'nao_cadastrado';
}

function readString(record: ApiRecord | undefined, keys: string[], fallback = '') {
  const value = firstValue(record, keys);
  return value === undefined || value === null ? fallback : String(value);
}

function readNumber(record: ApiRecord, keys: string[], fallback = 0) {
  const value = firstValue(record, keys);
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
}

function readOptionalNumber(record: ApiRecord | undefined, keys: string[]) {
  const value = firstValue(record, keys);
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : undefined;
}

function readBoolean(record: ApiRecord | undefined, keys: string[]) {
  const value = firstValue(record, keys);

  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    return ['1', 'true', 'yes', 'sim'].includes(value.trim().toLowerCase());
  }

  return undefined;
}

function firstValue(record: ApiRecord | undefined, keys: string[]) {
  if (!record) {
    return undefined;
  }

  for (const key of keys) {
    if (record[key] !== undefined) {
      return record[key];
    }
  }

  return undefined;
}

function readArray(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }

  const record = asRecord(value);

  return Array.isArray(record?.data) ? record.data : [];
}

function asRecord(value: unknown): ApiRecord | undefined {
  return typeof value === 'object' && value !== null ? (value as ApiRecord) : undefined;
}

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/-/g, '_');
}

function buildSigla(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}
