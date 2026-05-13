export const apiEndpoints = {
  auth: {
    login: '/auth/login',
    me: '/auth/me',
    logout: '/auth/logout',
  },
  patrimonio: {
    setorBens: (setorId: string | number) => `/setores/${setorId}/bens`,
  },
  conferencias: {
    create: '/conferencias',
    current: '/conferencias/atual',
    scan: (conferenciaId: string | number) => `/conferencias/${conferenciaId}/scan`,
    confirmarItem: (conferenciaId: string | number, itemId: string | number) =>
      `/conferencias/${conferenciaId}/itens/${itemId}/confirmar`,
    marcarNaoLocalizado: (conferenciaId: string | number, itemId: string | number) =>
      `/conferencias/${conferenciaId}/itens/${itemId}/nao-localizado`,
    observacaoItem: (conferenciaId: string | number, itemId: string | number) =>
      `/conferencias/${conferenciaId}/itens/${itemId}/observacao`,
    finalizar: (conferenciaId: string | number) => `/conferencias/${conferenciaId}/finalizar`,
  },
  solicitacoes: {
    solicitarTransferencia: (bemId: string | number) => `/bens/${bemId}/solicitar-transferencia`,
    solicitarInclusao: '/bens/solicitar-inclusao',
  },
} as const;
