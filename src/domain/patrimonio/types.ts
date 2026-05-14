export type AssetConferenceStatus =
  | 'pendente'
  | 'localizado'
  | 'nao_localizado'
  | 'divergente'
  | 'outro_setor'
  | 'nao_cadastrado'
  | 'aguardando_transferencia'
  | 'aguardando_inclusao';

export type ValidationOutcome =
  | 'localizado'
  | 'outro_setor'
  | 'nao_cadastrado'
  | 'ja_confirmado'
  | 'divergente';

export type Sector = {
  id: string;
  nome: string;
  sigla: string;
  unidade?: string;
  complemento?: string;
};

export type User = {
  id: string;
  nome: string;
  login: string;
  name?: string;
  username?: string;
  email?: string;
  setorId?: string;
  setorNome?: string;
  lotacao?: Sector;
};

export type AuthSession = {
  token?: string | null;
  usuario: User;
  setor: Sector;
};

export type PatrimonyAsset = {
  id: string;
  plaqueta: string;
  descricao: string;
  situacao?: string;
  setorAtual: Sector;
  unidade?: string;
  complemento?: string;
  dataIncorporacao?: string;
  valorAquisicao?: number;
  responsavel?: string;
  status: AssetConferenceStatus;
  ultimaConferenciaEm?: string;
};

export type ConferenceSummary = {
  total: number;
  localizados: number;
  pendentes: number;
  naoLocalizados: number;
  divergencias: number;
  outroSetor: number;
};

export type ConferenceSession = {
  id: string;
  setor: Sector;
  usuarioNome: string;
  iniciadaEm: string;
  resumo: ConferenceSummary;
  bens: PatrimonyAsset[];
};

export type AssetValidationResult = {
  resultado: ValidationOutcome;
  mensagem: string;
  bem?: PatrimonyAsset;
  podeConfirmar?: boolean;
  podeSolicitarTransferencia?: boolean;
  podeSolicitarInclusao?: boolean;
  podeRegistrarObservacao?: boolean;
};

export type ConferenceItem = {
  id: string;
  conferenciaId: string;
  bemId: string;
  codigoPatrimonial: string;
  status: AssetConferenceStatus;
  dataLeitura?: string;
  observacao?: string;
};

export type Usuario = User;
export type Setor = Sector;
export type BemPatrimonial = PatrimonyAsset;
export type Conferencia = ConferenceSession;
export type ItemConferencia = ConferenceItem;
export type ScanResult = AssetValidationResult;
