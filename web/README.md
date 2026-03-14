# Fraktal QA Cloud Frontend

Front-end SaaS em Nuxt para o produto de analise QA da Fraktal. Esta aplicacao substitui o dashboard React/Vite anterior e foi estruturada para consumir autenticacao, dados, storage e realtime do Supabase.

## Status atual

- Landing page publica com posicionamento do produto
- App shell autenticado com overview, nova analise, detalhe de run, relatorios e billing
- Dados mockados centralizados para facilitar a troca gradual por queries reais
- Cliente Supabase pronto via runtime config publico
- Design system persistido em `design-system/` seguindo o fluxo recomendado pelo UI UX Pro Max

## Comandos

Instale dependencias na pasta `web/`:

```bash
npm install
```

Rode em desenvolvimento:

```bash
npm run dev
```

Build de producao:

```bash
npm run build
```

Preview local da build:

```bash
npm run preview
```

Na raiz do repositorio tambem existem atalhos:

```bash
npm run dev:web
npm run build:web
npm run preview:web
```

## Variaveis de ambiente

Use o arquivo `.env.example` como base:

```bash
NUXT_PUBLIC_SUPABASE_URL=
NUXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Estrutura principal

- `app/pages/` paginas publicas e autenticadas
- `app/layouts/` shell publico e shell do produto
- `app/composables/useQaWorkspace.ts` estado mockado da operacao QA
- `app/composables/useSupabaseBrowser.ts` cliente browser do Supabase
- `design-system/MASTER.md` base visual global
- `design-system/pages/` overrides por pagina

## Direcao de UI

Este projeto segue o fluxo do repositório `ui-ux-pro-max-skill`:

1. Definir design system global antes de expandir a interface.
2. Criar overrides por pagina quando houver necessidade real de desvio.
3. Priorizar acessibilidade, clareza operacional, contraste em light mode e motion comedida.
4. Evitar visual genérico de SaaS, especialmente gradientes roxos/pink “AI slop”.

## Proximos passos de implementacao

1. Substituir dados mockados por leitura real do Supabase.
2. Conectar Supabase Auth no fluxo de login e workspace.
3. Persistir `analysis_requests`, `analysis_runs`, `run_events`, `findings` e `report_artifacts`.
4. Trocar o detalhe de run por subscriptions do Supabase Realtime.
