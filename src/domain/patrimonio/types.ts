export type AssetConferenceStatus = 'pendente' | 'conferido' | 'divergente';

export type ValidationOutcome = 'conferido' | 'fora_do_setor' | 'nao_encontrado' | 'ja_conferido';

export type Sector = {
  id: string;
  nome: string;
  sigla: string;
};

export type PatrimonyAsset = {
  id: string;
  plaqueta: string;
  descricao: string;
  setorAtual: Sector;
  responsavel?: string;
  status: AssetConferenceStatus;
  ultimaConferenciaEm?: string;
};

export type ConferenceSummary = {
  total: number;
  conferidos: number;
  pendentes: number;
  divergencias: number;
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
};
