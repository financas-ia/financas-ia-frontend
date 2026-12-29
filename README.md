# PredictIA — Frontend

Frontend de finanças pessoais: autenticação com 2FA, Open Finance via Pluggy (contas, transações e orçamentos), assistente de IA, educação financeira (CMS Prismic) e painel administrativo.

## Stack

- React 19, Vite 8 e TypeScript
- Tailwind CSS v4 (configuração "CSS-first": tokens de design em `src/index.css`, sem `tailwind.config.js`), com suporte a tema claro/escuro via `data-theme`
- React Router v7
- Axios para consumo da API
- Recharts (gráficos do dashboard)
- `@prismicio/client` (conteúdo de Educação Financeira)
- `react-pluggy-connect` (widget de conexão bancária Open Finance)
- ESLint e Vitest

## Pré-requisitos

- Node.js 20+
- A API backend (`financas-ia-backend-java`) rodando e acessível

## Configuração

A aplicação lê variáveis de ambiente de um arquivo `.env` na raiz (não versionado):

```bash
VITE_API_URL=http://localhost:8080
VITE_PRISMIC_REPOSITORY_NAME=predictia
VITE_PLUGGY_INCLUDE_SANDBOX=false
```

| Variável | Uso |
|---|---|
| `VITE_API_URL` | URL base da API backend, consumida em `src/services/api.ts` |
| `VITE_PRISMIC_REPOSITORY_NAME` | Nome do repositório Prismic usado pela Educação Financeira (`src/features/educacao/services/educacao.service.ts`); assume `predictia` quando ausente |
| `VITE_PLUGGY_INCLUDE_SANDBOX` | Com `true`, mostra os bancos de teste da Pluggy (Pluggy Bank) em **Conectar conta**. Qualquer outro valor os esconde |

### Bancos de teste da Pluggy

As variáveis `VITE_*` entram no build: depois de mudar o valor no Netlify, faça um **novo deploy**.

Antes de abrir o sistema a usuários reais, volte `VITE_PLUGGY_INCLUDE_SANDBOX` para `false`.

Credenciais públicas do Pluggy Bank, conforme a [documentação da Pluggy](https://docs.pluggy.ai/docs/sandbox):

| Usuário | Senha | Resultado |
|---|---|---|
| `user-ok` | `password-ok` | Conecta e importa (código `123456`, se pedido) |
| `user-locked` | `password-ok` | Conta bloqueada: a Pluggy recusa e nenhuma conexão é criada, por isso não serve para testar **Reconectar** |

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento (porta 5173)
npm run build    # type-check (tsc -b) + build de produção
npm run preview  # serve o build de produção localmente
npm run lint     # ESLint
npm run test     # Vitest
```

## Mapa de pastas

Código em `src/`, organizado por feature:

| Pasta | Responsabilidade |
|---|---|
| `features/auth` | Login, cadastro, recuperação de senha |
| `features/dashboard` | Resumo financeiro (cards, gráficos, transações recentes) |
| `features/transacoes` | Listagem, filtros e CRUD de lançamentos |
| `features/orcamentos` | Contas conectadas (Pluggy) e orçamento mensal |
| `features/educacao` | Galeria e leitura de artigos (Prismic CMS) |
| `features/chatbot` | Assistente de IA |
| `features/admin` | Painel administrativo (restrito a usuários `ADMIN`) |
| `components/layout` | Shell de navegação autenticado (`Sidebar`, `AppLayout`) e `AuthLayout` das telas públicas |
| `components/ui` | Componentes de UI reutilizáveis (Button, Card, Badge, Modal, Tooltip, ...) |
| `hooks` | Hooks compartilhados (`useAuth`, `useTheme`) |
| `lib` | Utilitários de sessão (`auth.ts`) e tema (`theme.ts`) |
| `routes` | Definição de rotas e proteção de rotas autenticadas |
| `services` | Cliente HTTP (`api.ts`) |

## Autenticação e papéis

A sessão é persistida em `localStorage` (token + dados do usuário). O papel (`role`) do usuário é lido da claim `role` do próprio JWT de acesso (`ADMIN` ou `USER`) — ver `src/lib/auth.ts`. Essa claim é só para a interface decidir o que exibir (ex. item "Painel Admin" no sidebar); a autorização de fato acontece no backend.

## Tema claro/escuro

Alternável pelo usuário (botão no sidebar), persistido em `localStorage` e aplicado via atributo `data-theme` no `<html>`, com um script inline em `index.html` para evitar flash de tema incorreto no carregamento.
