# Squad Memories — code-review

> Persistent memory for the Code Review & Security Audit Squad.
> The Pipeline Runner updates this file after each run with key learnings.

---

## Squad Creation — 2026-03-13

- Squad created by Arquiteto during onboarding session with Alex (Fraktal Softwares)
- Design decision: Econômico mode — 4 agents, 1 task each, lean pipeline
- Bruno Browser uses Playwright MCP — requires `@playwright/mcp` configured in `.mcp.json`
- Static finding IDs: REVIEW-001 to REVIEW-099 (Carlos Crítico)
- Dynamic finding IDs: REVIEW-101 to REVIEW-199 (Bruno Browser)
- Renata renumbers all findings globally in severity order in the final report
- Research enriched with: OWASP Top 10:2025 (released 2025), A03 and A10 are new entries
- Supported output formats: md, html, json, all

---

## Run 2026-03-13-202912 — app.oscara.com.br

**Target:** https://app.oscara.com.br (OSCARA ERP — Gestão Agropecuária)  
**Stack:** Nuxt.js + Supabase (BaaS) + PostgreSQL  
**Mode:** Web App only (sem código-fonte — Step 02 pulado)  
**Output:** `output/2026-03-13-202912/report.html` (Vera aprovado, score 95%)

### Achados chave
- **REVIEW-102 (Alta):** API REST Supabase exposta diretamente ao cliente — sem proxy. Segurança depende de RLS.
- **REVIEW-101 (Média):** JWT em localStorage (padrão Supabase JS SDK) — vulnerável a XSS.
- **REVIEW-109 (Média):** Senha "123456" aceita — política de senha fraca.
- **REVIEW-103 (Média):** Console logs de debug expostos em produção.
- Boas práticas confirmadas: user enumeration prevenido, logout invalida sessão, mobile responsivo.

### Aprendizados técnicos para próximas runs
- `browser_fill_form` falha sem `name` e `type` — usar `browser_type` com ref individual.
- `browser_evaluate` requer parâmetro `function` como string de arrow function `() => {...}`.
- No Supabase: checar RLS antes de qualquer teste de IDOR (property_id nos params é red flag).
- Nuxt.js 404 padrão sempre revela o framework no `<title>` — fácil de identificar.
- `browser_network_requests` é essencial para mapear endpoints Supabase expostos.
- Verificar `window.localStorage` logo após login para identificar padrão de storage de sessão.
- Rate limiting não foi testado (limitação desta run) — incluir em runs futuras.
- Supabase project ID visível em todas as chamadas — anotar para reconhecimento.
