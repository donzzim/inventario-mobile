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
EXPO_PUBLIC_API_URL=
EXPO_PUBLIC_USE_MOCK_API=true
```

Enquanto `EXPO_PUBLIC_API_URL` estiver vazio ou `EXPO_PUBLIC_USE_MOCK_API=true`, o app usa dados locais de homologacao. `EXPO_PUBLIC_EGAP_API_URL` ainda e aceito como fallback legado, mas novas configuracoes devem usar `EXPO_PUBLIC_API_URL`.

Ao executar em emulador ou aparelho fisico, `127.0.0.1` aponta para o proprio dispositivo. Nesse caso, troque a URL por `http://10.0.2.2:8000/mobile-api` no emulador Android ou pelo IP da maquina na rede local em aparelho fisico, mantendo o sufixo `/mobile-api`.

Para usar a API real, defina:

```bash
EXPO_PUBLIC_API_URL=http://127.0.0.1:8000/mobile-api
EXPO_PUBLIC_USE_MOCK_API=false
```

## Estrutura

```text
app/                         Rotas e telas do Expo Router
src/config/                  Configuracao de ambiente
src/core/api/                Cliente HTTP e erros de API
src/core/auth/               Armazenamento seguro de token
src/domain/patrimonio/       Tipos de dominio patrimonial
src/features/auth/           Gateway de autenticacao mobile
src/features/conferencia/    Fluxo de Bens no Setor
src/features/patrimonio/     Gateway de bens patrimoniais por setor
src/components/common/       Componentes reutilizaveis de UI
```

## Endpoints esperados

A camada mobile foi preparada para estes contratos iniciais:

```http
POST /mobile-api/auth/login
GET /mobile-api/auth/me
GET /mobile-api/setores/{setorId}/bens
POST /mobile-api/conferencias
GET /mobile-api/conferencias/atual
POST /mobile-api/conferencias/{conferenciaId}/scan
POST /mobile-api/conferencias/{conferenciaId}/itens/{itemId}/confirmar
POST /mobile-api/conferencias/{conferenciaId}/itens/{itemId}/nao-localizado
POST /mobile-api/conferencias/{conferenciaId}/itens/{itemId}/observacao
POST /mobile-api/conferencias/{conferenciaId}/finalizar
```

Payload de leitura:

```json
{
  "codigo_patrimonial": "100234",
  "plaqueta": "100234",
  "origem": "scanner"
}
```

O backend deve concentrar autenticacao, autorizacao por usuario/setor, regras de negocio, consulta e gravacao no banco do EGap.
