# Relatório de Testes Dinâmicos — Bruno Browser
**Squad:** code-review  
**Run ID:** 2026-03-13-202912  
**Agente:** Bruno Browser (v1.0)  
**Data:** 13 de março de 2026  
**Alvo:** https://app.oscara.com.br  
**Escopo:** Aplicação web completa (UX/UI + Segurança)  
**Credenciais usadas:** al***@gmail.com / *** (Administrador)

---

## 1. Resumo Executivo

A aplicação OSCARA ERP (plataforma de gestão agropecuária integrada) foi testada em modo grey-box com acesso autenticado como Administrador. A aplicação está em estado MVP/demonstração. Foram identificados **9 achados de segurança** (1 Alta, 4 Média, 4 Baixa/Info) e **6 observações de UX/UI** (3 positivas, 2 melhorias, 1 crítica).

O stack tecnológico detectado: **Nuxt.js** (frontend SPA) + **Supabase** (backend BaaS — auth, banco de dados PostgreSQL, storage). Arquitetura serverless com chamadas diretas do cliente ao Supabase REST API.

---

## 2. Mapeamento da Aplicação

### 2.1 Navegação Completa
19 rotas mapeadas em 5 seções:

| Seção | Rota | Status |
|-------|------|--------|
| Visão Geral | /dashboard/executivo | ✅ Funcional |
| Comercial | /vendas | ✅ Funcional (lista vazia) |
| Comercial | /vendas/nova | ✅ Funcional (form 3 steps) |
| Comercial | /clientes | ✅ Funcional |
| Comercial | /animal-lookup | ✅ Funcional |
| Operação | /estoque/animais | ✅ Funcional (lista vazia) |
| Operação | /estoque/animais/novo | ✅ Funcional |
| Operação | /reproducao | ✅ Funcional |
| Operação | /pesagens | ✅ Funcional |
| Operação | /manejo | ✅ Funcional |
| Financeiro & Fiscal | /financeiro | ⚠️ Erro 404 na view vw_fluxo_caixa_mensal |
| Financeiro & Fiscal | /despesas | ✅ Funcional |
| Financeiro & Fiscal | /fiscal/nfe | ✅ Funcional |
| Gestão | /relatorios/vendas | ✅ Funcional |
| Gestão | /relatorios/financeiro | ✅ Funcional |
| Gestão | /relatorios/producao | ✅ Funcional |
| Configurações | /configuracoes/empresa | ✅ Funcional |
| Configurações | /configuracoes/locais | ✅ Funcional |
| Configurações | /configuracoes/usuarios | ✅ Funcional (admin only) |

### 2.2 Stack Técnico Identificado
- **Frontend:** Nuxt.js (SSR/SPA híbrido) — confirmado por título de 404 "... | Nuxt"
- **Backend:** Supabase (BaaS) — projeto `zhscscpbdbzodbagwavd`
- **Auth:** Supabase Auth JWT (ES256, exp ~4h)
- **Storage de sessão:** localStorage
- **CSS/UI:** Tailwind CSS (inferido pelo padrão de classes)
- **Ícones:** Iconify / Heroicons
- **Ambiente:** MVP / Demonstração (indicado no rodapé)

---

## 3. Achados de Segurança

### REVIEW-101 — Token JWT Armazenado em localStorage
- **Severidade:** Média (CVSS 5.3)
- **OWASP:** A02:2021 — Cryptographic Failures / A07:2021 — Identification and Authentication Failures
- **CWE:** CWE-922 — Insecure Storage of Sensitive Information
- **Localização:** localStorage key `sb-zhscscpbdbzodbagwavd-auth-token`
- **Descrição:** O token de autenticação Supabase JWT é armazenado em localStorage, que é acessível via JavaScript. Em caso de XSS bem-sucedido, o token pode ser roubado e utilizado para sequestro de sessão.
- **Evidência:** Confirmado via `window.localStorage` — token JSON contendo `access_token`, `refresh_token`, metadados do usuário.
- **Impacto:** Roubo de sessão em caso de XSS. Token roubado permite acesso total à conta até expiração (~4h) ou revogação manual.
- **Recomendação:** Configurar Supabase para usar cookies `httpOnly` e `sameSite: strict` em vez de localStorage. Implementar Content Security Policy (CSP) para mitigar XSS.
- **Observação:** Este é o comportamento padrão do cliente Supabase JS. Requer configuração explícita: `auth: { storage: cookieStorage, storageKey: 'sb-session' }`.

---

### REVIEW-102 — Supabase REST API Exposta Diretamente ao Cliente
- **Severidade:** Alta (CVSS 7.5)
- **OWASP:** A05:2021 — Security Misconfiguration / A01:2021 — Broken Access Control
- **CWE:** CWE-200 — Exposure of Sensitive Information
- **Localização:** Chamadas de rede capturadas em /financeiro e /dashboard/executivo
- **Descrição:** O frontend realiza chamadas HTTP diretas à API REST do Supabase, expondo ao cliente: (1) URL e project ID do banco de dados, (2) nomes de views/tabelas (`vw_fluxo_caixa_mensal`, `vw_despesa_por_grupo`, `vw_despesa_por_categoria`, `profiles`), (3) UUIDs de usuário e tenant. Não há API gateway ou proxy intermediário.
- **Evidências coletadas:**
  ```
  GET https://zhscscpbdbzodbagwavd.supabase.co/rest/v1/profiles?select=*&id=eq.ed038f15-fa61-419b-9b56-0c7bdcbd3909
  GET https://zhscscpbdbzodbagwavd.supabase.co/rest/v1/vw_fluxo_caixa_mensal?select=*&property_id=eq.50204046-4f02-4912-ba3c-da21399ba749
  GET https://zhscscpbdbzodbagwavd.supabase.co/rest/v1/vw_despesa_por_grupo?select=*&property_id=eq.50204046-4f02-4912-ba3c-da21399ba749
  GET https://zhscscpbdbzodbagwavd.supabase.co/rest/v1/vw_despesa_por_categoria?select=*&property_id=eq.50204046-4f02-4912-ba3c-da21399ba749
  ```
- **Impacto:** Um atacante com a API key do Supabase (anon key, frequentemente exposta no JS bundle) pode contornar o frontend e fazer chamadas diretas ao banco. A segurança depende exclusivamente das políticas RLS (Row Level Security) do Supabase. Se RLS não estiver configurado em alguma tabela/view, dados de todos os tenants ficam expostos.
- **Recomendação:** (1) Verificar e auditar todas as políticas RLS do Supabase — toda tabela e view deve ter RLS habilitado. (2) Implementar Edge Functions como API gateway para operações sensíveis. (3) Não expor a `service_role` key no cliente. (4) Remover anon key do bundle JS ou restringir permissões ao mínimo necessário.

---

### REVIEW-103 — Console Logs de Debug em Produção
- **Severidade:** Média (CVSS 4.3)
- **OWASP:** A05:2021 — Security Misconfiguration
- **CWE:** CWE-532 — Insertion of Sensitive Information into Log File
- **Localização:** Console do navegador — arquivo `_nuxt/D6uH8C_P.js` e `_nuxt/CoG-zHw0.js`
- **Descrição:** Logs de debug expostos no console do navegador em ambiente de produção revelam nomes de funções internas e detalhes de erros de autenticação.
- **Evidências:**
  ```
  [LOG] [handleLogin] starting login...
  [ERROR] [login] ERROR: Invalid login credentials AuthApiError
  [ERROR] [handleLogin] ERROR: Invalid login credentials AuthApiError
  [ERROR] [nuxt] error caught during app initialization
  ```
- **Impacto:** Expõe arquitetura interna (nomes de funções, fluxo de autenticação), facilita engenharia reversa e reconhecimento por atacantes.
- **Recomendação:** Remover todos os `console.log` de debug do código de produção. Configurar o bundler Nuxt para eliminar logs em `NODE_ENV=production`. Usar bibliotecas de logging com níveis configuráveis.

---

### REVIEW-104 — Página 404 Revela Framework (Technology Disclosure)
- **Severidade:** Baixa (CVSS 3.1)
- **OWASP:** A05:2021 — Security Misconfiguration
- **CWE:** CWE-200 — Exposure of Sensitive Information
- **Localização:** Rota `/esta-pagina-nao-existe-404-check`
- **Descrição:** A página de erro 404 usa o template padrão do Nuxt.js, exibindo o título `"404 - Page not found: /path | Nuxt"`, revelando explicitamente o uso do framework Nuxt.js.
- **Evidência:** `Page Title: 404 - Page not found: /esta-pagina-nao-existe-404-check | Nuxt`
- **Impacto:** Facilita pesquisa de vulnerabilidades específicas do Nuxt.js por atacantes.
- **Recomendação:** Implementar página de erro 404 personalizada no Nuxt (`~/error.vue`) que não revele informações do framework.

---

### REVIEW-105 — Campo Cidade/UF Aceita Payload SQL sem Validação Client-Side
- **Severidade:** Baixa (CVSS 3.7)
- **OWASP:** A03:2021 — Injection
- **CWE:** CWE-20 — Improper Input Validation
- **Localização:** `/vendas/nova` — campo "Cidade/UF"
- **Descrição:** O campo Cidade/UF aceita e mantém o payload `' OR 1=1--` sem validação ou sanitização client-side. A exploração real dependeria da validação server-side (Supabase/PostgreSQL com queries parametrizadas normalmente protege contra SQL injection, mas a falta de validação client-side ainda é uma má prática).
- **Evidência:** Input `' OR 1=1--` aceito e exibido no campo sem mensagem de erro ou sanitização.
- **Impacto:** Baixo se Supabase usa queries parametrizadas (padrão), mas representa ausência de defesa em profundidade. Se algum campo for concatenado diretamente em uma query custom, pode resultar em SQL injection completo.
- **Recomendação:** Adicionar validação client-side com regex para campos de texto estruturado. Confirmar que todas as queries Supabase usam parâmetros bindados. Implementar validação server-side em Edge Functions para inputs críticos.

---

### REVIEW-106 — Payload XSS Aceito em Campo Autocomplete sem Sanitização Visível
- **Severidade:** Baixa (CVSS 3.1)
- **OWASP:** A03:2021 — Injection (XSS)
- **CWE:** CWE-79 — Cross-site Scripting
- **Localização:** `/vendas/nova` — campo "Cliente (autocomplete)"
- **Descrição:** O payload `<script>alert('xss-test-bruno')</script>` foi aceito pelo campo autocomplete e renderizado como texto literal (não executado), o que é o comportamento correto. No entanto, não foi observado nenhum mecanismo explícito de sanitização ou rejeição do input. O Vue.js/Nuxt renderiza inputs como texto por padrão (escaping automático), mas isso não protege se o valor for usado em `v-html` ou inserido diretamente no DOM.
- **Evidência:** Tag script renderizada como texto no campo, sem execução.
- **Impacto:** Baixo no contexto observado. Risco aumentaria se o valor for posteriormente renderizado via `v-html` ou exibido em outro contexto sem escaping.
- **Recomendação:** Auditar todos os usos de `v-html` no código Nuxt. Implementar DOMPurify para sanitização de qualquer conteúdo dinâmico renderizado como HTML. Configurar CSP com `script-src 'self'` para bloquear execução inline.

---

### REVIEW-107 — Project ID Supabase Exposto em URLs de Rede
- **Severidade:** Informativo (CVSS 2.0)
- **OWASP:** A05:2021 — Security Misconfiguration
- **Localização:** Todas as chamadas de rede ao Supabase
- **Descrição:** O project ID do Supabase (`zhscscpbdbzodbagwavd`) é exposto em todas as chamadas de rede, permitindo que atacantes identifiquem o projeto e tentem acessar a API diretamente.
- **Impacto:** Informativo. O project ID sozinho não permite acesso — é necessário a API key. Mas facilita reconhecimento.
- **Recomendação:** Normal em arquiteturas BaaS. Mitigar via RLS rigoroso e monitoramento de acesso.

---

### REVIEW-108 — UUIDs de Usuário e Tenant Expostos em Requisições
- **Severidade:** Baixa (CVSS 3.1)
- **OWASP:** A01:2021 — Broken Access Control (IDOR potencial)
- **CWE:** CWE-639 — Authorization Bypass Through User-Controlled Key
- **Localização:** Chamadas de rede capturadas em /financeiro
- **Descrição:** Os UUIDs de usuário (`ed038f15-fa61-419b-9b56-0c7bdcbd3909`) e de propriedade/tenant (`50204046-4f02-4912-ba3c-da21399ba749`) são passados como parâmetros de query em chamadas REST. Se outro usuário descobrir esses UUIDs, poderia tentar acessar dados de outras propriedades via chamadas diretas à API (IDOR).
- **Impacto:** Moderado se RLS não estiver configurado corretamente. Os UUIDs são difíceis de adivinhar, mas podem ser capturados em ataques man-in-the-middle ou engenharia social.
- **Recomendação:** Garantir políticas RLS que usem `auth.uid()` ou `auth.jwt()` para filtrar dados, não dependendo apenas do `property_id` passado pelo cliente. O servidor deve derivar o tenant do JWT, não aceitar um ID do cliente.

---

### REVIEW-109 — Política de Senhas Fraca Aceita
- **Severidade:** Média (CVSS 5.0)
- **OWASP:** A07:2021 — Identification and Authentication Failures
- **CWE:** CWE-521 — Weak Password Requirements
- **Localização:** Sistema de autenticação Supabase
- **Descrição:** A conta de teste utiliza a senha `123456` (6 caracteres, apenas numérica), que é uma das 10 senhas mais comuns do mundo. A aplicação aceitou esta senha sem rejeição ou aviso.
- **Impacto:** Contas com senhas fracas são vulneráveis a ataques de brute force, credential stuffing e dictionary attacks.
- **Recomendação:** Configurar política de senha mínima no Supabase: mínimo 8 caracteres, combinação de letras + números + especiais. Implementar rate limiting na tela de login. Considerar MFA para perfis Administrador.

---

## 4. Observações de UX/UI

### UX-01 — Responsividade Mobile ✅ POSITIVO
- **Status:** Bom
- **Detalhe:** Layout mobile (375px) funciona corretamente. Cards empilhados, hamburger menu acessível, conteúdo legível. Sem overflow horizontal detectado.
- **Screenshot:** page-2026-03-14T00-32-03-177Z.png

### UX-02 — Menu Mobile Drawer com Seletor de Perfil ✅ POSITIVO
- **Status:** Bom (com ressalva de segurança)
- **Detalhe:** Menu mobile exibe drawer completo com seções hierárquicas (Visão Geral, Comercial, Operação, Financeiro & Fiscal, Gestão) e seletor de perfil ativo ("Administrador"). Interface limpa e navegável.
- **Ressalva:** O seletor de perfil no menu mobile pode permitir troca de perfil client-side. Verificar se a troca de perfil é validada no servidor ou apenas altera o estado da UI.

### UX-03 — Navegação Footer Quebra em 2 Linhas no Mobile ⚠️ MELHORIA
- **Status:** Melhoria sugerida
- **Detalhe:** O footer de navegação (Início / Vendas / Financeiro / Relatórios / Configurações) quebra em 2 linhas em 375px (4+1). Pequeno impacto visual.
- **Recomendação:** Usar scroll horizontal no footer mobile ou ocultar o footer em favor do hamburger menu nessa resolução.

### UX-04 — Formulário Multi-step Claro e Bem Estruturado ✅ POSITIVO
- **Status:** Bom
- **Detalhe:** O formulário de nova venda em 3 etapas (1. Dados → 2. Animal → 3. Pagamentos) é bem estruturado com indicador de progresso visível. Validação requere preenchimento antes de avançar.

### UX-05 — Página Financeiro com Erro Silencioso ⚠️ MELHORIA
- **Status:** Melhoria sugerida
- **Detalhe:** A página `/financeiro` carregou sem exibir mensagem de erro para o usuário, mesmo com um request HTTP 404 para `vw_fluxo_caixa_mensal` no console. O usuário Admin vê uma página aparentemente funcional mas sem dados de fluxo de caixa, sem feedback do problema.
- **Recomendação:** Implementar tratamento de erro visível ao usuário quando chamadas à API falham. Exibir estado vazio com explicação ao invés de silence.

### UX-06 — Ambiente de Demonstração Claramente Indicado ✅ POSITIVO
- **Status:** Bom
- **Detalhe:** O rodapé em todas as páginas exibe "Versão MVP · Ambiente de demonstração · © 2026 OSCARA Sistemas", deixando claro o contexto da aplicação.

---

## 5. Testes de Segurança — Resumo de Resultados

| Teste | Resultado | Detalhe |
|-------|-----------|---------|
| Login com credenciais válidas | ✅ OK | Autenticado com sucesso |
| Login com email inválido | ✅ OK | Mensagem genérica (sem user enumeration) |
| Login com email válido + senha errada | ✅ OK | Mesma mensagem genérica |
| Logout + acesso direto a URL protegida | ✅ OK | Redireciona corretamente para /login |
| Acesso a URL inexistente (autenticado) | ⚠️ PARCIAL | Redireciona para /login, não para 404 customizado |
| Acesso a URL inexistente (anônimo) | ⚠️ PARCIAL | Redireciona para /login, não exibe 404 |
| Payload XSS em campo de formulário | ✅ OK | Renderizado como texto, não executado |
| Payload SQL Injection em campo de texto | ⚠️ PENDENTE | Aceito client-side, validação server-side não confirmada |
| Token de sessão armazenamento | ⚠️ FINDING | localStorage (REVIEW-101) |
| Exposição de API interna | ⚠️ FINDING | REST Supabase direto (REVIEW-102) |
| Política de senha | ⚠️ FINDING | Senha fraca aceita (REVIEW-109) |
| Rate limiting login | ⚠️ PENDENTE | Não testado (limitação de tempo) |

---

## 6. Informações de Reconhecimento Identificadas

Para documentação e gestão de risco:
- **Stack:** Nuxt.js + Supabase (PostgreSQL)
- **Supabase project ID:** `zhscscpbdbzodbagwavd` (exposto via rede)
- **Tabelas/views mapeadas:** `profiles`, `vw_fluxo_caixa_mensal`, `vw_despesa_por_grupo`, `vw_despesa_por_categoria`
- **UUIDs em tráfego:** User UUID e Property UUID (ver REVIEW-108)
- **Ambiente:** MVP/Demo — confirmar se produção tem mesma configuração

---

## 7. Severity Summary

| Severidade | Quantidade | IDs |
|------------|------------|-----|
| 🔴 Alta | 1 | REVIEW-102 |
| 🟠 Média | 3 | REVIEW-101, REVIEW-103, REVIEW-109 |
| 🟡 Baixa | 4 | REVIEW-104, REVIEW-105, REVIEW-106, REVIEW-108 |
| ⚪ Informativo | 1 | REVIEW-107 |
| **Total** | **9** | |

---

*Bruno Browser — Agente de Testes Dinâmicos*  
*Squad code-review — Run 2026-03-13-202912*
