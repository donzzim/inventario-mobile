# Inventario Mobile EGap

Aplicacao mobile em React Native com Expo para apoiar a conferencia de bens patrimoniais por setor no fluxo do EGap.

## Stack inicial

- Expo SDK 54 com Expo Router
- React Native e TypeScript em modo estrito
- `expo-camera` para leitura de codigo de barras/plaqueta
- `expo-secure-store` para armazenamento seguro de token
- Camada de API intermediaria, sem acesso direto ao banco pelo app

## Como executar

```bash
npm install
npm run start
```

No PowerShell com execucao de scripts bloqueada, use os binarios `.cmd`:

```bash
npm.cmd run start
```

## Configuracao da API

Crie um `.env` a partir do `.env.example`.

```bash
EXPO_PUBLIC_EGAP_API_URL=https://api.egap.exemplo.local
EXPO_PUBLIC_USE_MOCK_API=false
```

Enquanto `EXPO_PUBLIC_EGAP_API_URL` estiver vazio ou `EXPO_PUBLIC_USE_MOCK_API=true`, o app usa dados locais de homologacao.

## Estrutura

```text
app/                         Rotas e telas do Expo Router
src/config/                  Configuracao de ambiente
src/core/api/                Cliente HTTP e erros de API
src/core/auth/               Armazenamento seguro de token
src/domain/patrimonio/       Tipos de dominio patrimonial
src/features/conferencia/    Fluxo de Bens no Setor
```

## Endpoints esperados

A camada mobile foi preparada para estes contratos iniciais:

```http
GET /mobile/conferencias/ativa
POST /mobile/conferencias/{sessionId}/bens/validacoes
```

Payload de validacao:

```json
{
  "plaqueta": "100234",
  "origem": "scanner"
}
```

O backend deve concentrar autenticacao, autorizacao por usuario/setor, regras de negocio, consulta e gravacao no banco do EGap.
