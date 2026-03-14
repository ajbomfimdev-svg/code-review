# Code Review & Security Audit Report
**Projeto:** manager_farm_flutter — Manager Farm (Gestão Agropecuária)  
**Empresa:** Fraktal Softwares  
**Data:** 2026-03-13  
**Analista estático:** 🔍 Carlos Crítico  
**Compilação:** 📋 Renata Relatório  
**Escopo:** Análise estática do código-fonte Flutter (análise dinâmica não aplicada nesta run)  
**Run ID:** 2026-03-13-224329  

---

## Sumário Executivo

O aplicativo **Manager Farm Flutter** é um aplicativo móvel de gestão agropecuária desenvolvido em Flutter com backend Supabase e integração Gemini AI. A revisão estática identificou **14 achados** — 1 Crítico, 2 Altos, 4 Médios, 3 Baixos e 4 Informativos.

**Risco geral: 🔴 Alto** — a existência de uma chave de API ativa hardcoded em arquivo não protegido pelo `.gitignore` representa um risco imediato de comprometimento de credenciais e acesso não autorizado à infraestrutura de IA.

### Top 3 riscos imediatos

1. **REVIEW-001 (Crítico):** Chave Gemini API (`AIzaSyD3jZj...`) armazenada em `env.json` não listado no `.gitignore` — provável exposição no histórico Git. **Ação imediata:** revogar a chave no Google Cloud Console.
2. **REVIEW-002 (Alto):** Chave API transmitida como parâmetro de URL em todas as chamadas Gemini — exposta em logs de proxy e adb. **Ação imediata:** migrar para `Authorization: Bearer` header.
3. **REVIEW-003 (Alto):** URL e anon key do Supabase hardcoded como valores default no código-fonte — qualquer desenvolvedor que faça build sem `--dart-define` usa produção como padrão.

### Recomendações Imediatas (SLA: 24–72h)
- [ ] Revogar `AIzaSyD3jZj3Q6DlpAjqeOq4Lcumk0OwJ1ouC3I` no Google Cloud Console
- [ ] Adicionar `env.json` e `assets/.env` ao `.gitignore`
- [ ] Auditar histórico Git para commits com credenciais (`git log -- env.json assets/.env`)

---

## Distribuição de Severidade

| Severidade | Quantidade | IDs |
|------------|-----------|-----|
| 🔴 Crítico | 1 | REVIEW-001 |
| 🟠 Alto | 2 | REVIEW-002, REVIEW-003 |
| 🟡 Médio | 4 | REVIEW-004, REVIEW-005, REVIEW-006, REVIEW-007 |
| 🔵 Baixo | 3 | REVIEW-007, REVIEW-008, REVIEW-009 |
| ⚪ Info | 4 | REVIEW-010, REVIEW-011, REVIEW-012, REVIEW-013, REVIEW-014 |

> *Nota: REVIEW-007 é renumerado abaixo seguindo ordem global de severidade.*

---

## Achados Detalhados

---

### REVIEW-001 — Chave de API Hardcoded em Arquivo Não Protegido
**Severidade:** 🔴 Crítico | **Categoria:** A02:2025 – Cryptographic Failures | **CWE:** CWE-798  
**Arquivo:** `env.json` (raiz do projeto) | **SLA de remediação:** 24h

**Descrição:**  
O arquivo `env.json` contém a chave Gemini API ativa em texto claro: `"GEMINI_API_KEY": "AIzaSyD3jZj3Q6DlpAjqeOq4Lcumk0OwJ1ouC3I"`. O `.gitignore` do projeto não inclui este arquivo, indicando risco elevado de que a chave esteja versionada no repositório Git.

Adicionalmente, `main.dart` (linhas 28–30) emite `print('GEMINI_API_KEY loaded: YES (39 chars)')` na inicialização, confirmando a presença da chave para qualquer pessoa com acesso ao Logcat.

**Vetor de ataque:** Qualquer colaborador com acesso ao repositório, ou atacante que obtenha o repositório, extrai a chave e realiza chamadas ilimitadas à API Gemini às custas do projeto. A descompilação do APK também expõe `assets/.env`.

**Impacto:** Gasto não autorizado na API Gemini, possível uso da chave para ataques de prompt injection contra os workflows de IA da aplicação, interrupção do serviço após revogação forçada.

**Remediação:**
1. Revogar imediatamente a chave `AIzaSyD3jZj3Q6DlpAjqeOq4Lcumk0OwJ1ouC3I` no Google Cloud Console.
2. Adicionar ao `.gitignore`: `env.json`, `assets/.env`, `.env`, `.env.*`
3. Reescrever histórico Git se o arquivo foi commitado (`git filter-repo --path env.json --invert-paths`)
4. Usar exclusivamente `--dart-define=GEMINI_API_KEY=...` em CI/CD. Remover o dotenv fallback de produção.
5. Solução robusta: proxy de Edge Function Supabase para chamadas Gemini — chave nunca sai do servidor.

---

### REVIEW-002 — Chave API Transmitida via Parâmetro de URL
**Severidade:** 🟠 Alto | **Categoria:** A02:2025 – Cryptographic Failures | **CWE:** CWE-598  
**Arquivo:** `lib/gemini/gemini_client.dart` | **Funções:** `extractSoilAnalysisFromDocumentBase64()` (l.88), `generateSoilRecommendations()` (l.221), `generateCultureNutrients()` (l.314) | **SLA:** 7 dias

**Descrição:**
```dart
final uri = Uri.parse('$_apiUrl?key=${Env.geminiApiKey}');
```
A chave API é parte da URL em todas as chamadas HTTP POST ao Gemini. Isso a expõe em: logs de proxy reverso/CDN, logs de acesso HTTP no lado do Google, `adb logcat` (nível network), e arquivos de referência de qualquer redirect HTTP.

**Vetor de ataque:** Proxy de rede intercepta qualquer requisição e lê a chave da URL. Em ambientes corporativos com inspeção TLS, todos os logs de proxy contêm a chave em texto claro.

**Remediação:**
```dart
// Antes:
final uri = Uri.parse('$_apiUrl?key=${Env.geminiApiKey}');
final response = await http.post(uri, headers: {'Content-Type': 'application/json'}, ...);

// Depois:
final uri = Uri.parse(_apiUrl);
final response = await http.post(
  uri,
  headers: {
    'Content-Type': 'application/json',
    'x-goog-api-key': Env.geminiApiKey,  // header recomendado pelo Google
  },
  body: ...,
);
```

---

### REVIEW-003 — Credenciais Supabase Hardcoded como Defaults no Código
**Severidade:** 🟠 Alto | **Categoria:** A05:2025 – Security Misconfiguration | **CWE:** CWE-798  
**Arquivo:** `lib/env.dart` (linhas 3–11) | **SLA:** 7 dias

**Descrição:**
```dart
static const String supabaseUrl = String.fromEnvironment(
  'SUPABASE_URL',
  defaultValue: 'https://vtmidrugermwqgfhawos.supabase.co',
);
static const String supabaseAnonKey = String.fromEnvironment(
  'SUPABASE_ANON_KEY',
  defaultValue: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
);
```
Quando o app é buildado sem `--dart-define`, as credenciais de produção são embutidas no binário compilado. O projeto ID (`vtmidrugermwqgfhawos`) e a anon key ficam visíveis por strings-grep no APK.

**Impacto:** Acesso não autorizado ao banco de dados Supabase de produção (leitura/escrita) conforme configuração de RLS. Abuso de Storage, Edge Functions e limites de rate.

**Remediação:**
1. Remover os `defaultValue` — forçar `StateError` se ausentes (padrão já adotado em `supabase_bootstrap.dart`).
2. Criar projeto Supabase separado para desenvolvimento/staging.
3. Fornecer credenciais exclusivamente via CI/CD secrets com `--dart-define`.

---

### REVIEW-004 — `print()` em Código de Produção
**Severidade:** 🟡 Médio | **Categoria:** A09:2025 – Security Logging & Monitoring Failures | **CWE:** CWE-532  
**Arquivo:** `lib/gemini/gemini_client.dart` (l.170–175, 194–195), `lib/main.dart` (l.28–30) | **SLA:** 14 dias

**Descrição:**  
`print()` em código de produção Flutter é acessível via `adb logcat` e em builds de release em dispositivos com nível de log adequado. Os seguintes prints foram identificados:
- `main.dart:28–30`: confirma presença e comprimento da API key
- `gemini_client.dart:170`: marca todas as chamadas à API Gemini com `=== GEMINI API RESPONSE ===`
- `gemini_client.dart:174`: imprime corpo dos erros HTTP (pode conter dados internos)

**Remediação:** Substituir por `debugPrint()` ou `if (kDebugMode) debugPrint(...)`.

---

### REVIEW-005 — Política de Senha Fraca (Mínimo 6 Caracteres, Sem Complexidade)
**Severidade:** 🟡 Médio | **Categoria:** A07:2025 – Identification & Authentication Failures | **CWE:** CWE-521  
**Arquivo:** `lib/screens/register_screen.dart` | **Função:** `_createAccount()` (l.81) | **SLA:** 14 dias

**Descrição:**
```dart
if (password.length < 6) {
  setState(() => _error = 'A senha deve ter no mínimo 6 caracteres.');
  return;
}
```
Sem requisito de complexidade: `aaaaaa` passa na validação. NIST SP 800-63B recomenda mínimo de 8 caracteres.

**Remediação:** Aumentar para 8 caracteres mínimos; adicionar requisito de pelo menos 1 dígito ou símbolo; considerar integração com política de senha do Supabase.

---

### REVIEW-006 — Arquivos de Configuração Sensíveis Sem Entrada no `.gitignore`
**Severidade:** 🟡 Médio | **Categoria:** A02:2025 – Cryptographic Failures | **CWE:** CWE-312  
**Arquivo:** `.gitignore` (raiz do projeto) | **SLA:** 24h

**Descrição:**  
`.gitignore` não contém entradas para `env.json`, `assets/.env`, ou qualquer padrão `*.env`. Ambos os arquivos de configuração com dados sensíveis não estão protegidos contra versionamento acidental.

**Remediação:**
```gitignore
# Secrets
env.json
assets/.env
.env
.env.*
!.env.example
```

---

### REVIEW-007 — `setState()` Sem Guarda `mounted` no Bloco `catch` do Login
**Severidade:** 🔵 Baixo | **Categoria:** Code Quality | **CWE:** CWE-404  
**Arquivo:** `lib/screens/login_screen.dart` | **Função:** `_submit()` | **SLA:** 30 dias

**Descrição:**  
O bloco `catch` chama `setState()` sem verificar `mounted`, podendo causar `FlutterError: setState() called after dispose()` se o widget for desmontado durante o `await signIn(...)`:
```dart
} catch (e) {
  setState(() => _error = message); // ← sem guarda mounted
}
```

**Remediação:**
```dart
} catch (e) {
  if (mounted) setState(() => _error = message);
}
```

---

### REVIEW-008 — Ausência de Rate Limiting Client-Side na Autenticação
**Severidade:** 🔵 Baixo | **Categoria:** A07:2025 | **CWE:** CWE-307  
**Arquivo:** `lib/screens/login_screen.dart` | **SLA:** 30 dias

**Descrição:**  
Sem throttle client-side entre tentativas de login. Depende inteiramente do rate limiting server-side do Supabase. Uma implementação client-side de backoff exponencial após falhas consecutivas é recomendada.

---

### REVIEW-009 — Sem Handler de Erros Global / Crash Reporting
**Severidade:** 🔵 Baixo | **Categoria:** A09:2025 | **CWE:** CWE-390  
**Arquivo:** `lib/main.dart` | **SLA:** 30 dias

**Descrição:**  
Sem `FlutterError.onError` ou `PlatformDispatcher.instance.onError`. Exceções não capturadas em produção são silenciosas. Integração com Crashlytics ou Sentry recomendada.

---

### REVIEW-010 — Prompts Inline Extensos (Code Smell)
**Severidade:** ⚪ Info | **Categoria:** Clean Code  
**Arquivo:** `lib/gemini/gemini_client.dart` (l.100–165, l.238–296)

**Descrição:**  
Strings de prompt com 60–70 linhas embutidas em métodos do `ClientGeminiClient`. O padrão `assets/knowledge/` já existe no projeto — os prompts devem seguir o mesmo padrão.

---

### REVIEW-011 — `rawQuery`/`rawUpdate` com Parâmetros Seguros (Verificado)
**Severidade:** ⚪ Info | **Categoria:** A03:2025 – Injection | **CWE:** CWE-89 (Cleared)  
**Arquivo:** `lib/offline/local_store.dart` (l.96, l.347)

Ambos os usos de `rawQuery`/`rawUpdate` utilizam placeholders `?` com `whereArgs` — padrão seguro contra SQL injection. **Sem achado de injeção.**

---

### REVIEW-012 — Ausência de Certificate Pinning
**Severidade:** ⚪ Info | **Categoria:** A08:2025 | **CWE:** CWE-295  
**Arquivos:** `lib/supabase_bootstrap.dart`, `lib/gemini/gemini_client.dart`

Sem certificate pinning para Supabase ou Gemini. Em redes comprometidas, um proxy MITM com CA confiável pode interceptar o tráfego. Avaliar risco conforme perfil do usuário final (produtor rural em campo).

---

### REVIEW-013 — Cobertura de Testes Mínima
**Severidade:** ⚪ Info | **Categoria:** Code Quality  
**Arquivo:** `test/widget_test.dart`

Apenas 1 smoke test sem cobertura de lógica de negócio. Áreas críticas sem testes: autenticação, sync service, cliente Gemini, roteamento, schema SQLite. Meta recomendada: 60%+ de cobertura no service layer.

---

### REVIEW-014 — `unawaited` Future Sem Tratamento de Erro em `initState`
**Severidade:** ⚪ Info | **Categoria:** Code Quality | **CWE:** CWE-390  
**Arquivo:** `lib/main.dart` | **Função:** `_MyAppState.initState()` (l.51)

`unawaited(syncNow(...))` descarta erros silenciosamente. Adicionar `.catchError()` para logging de exceções inesperadas no boot.

---

## Cobertura OWASP Top 10:2025

| # | Categoria | Status | Achados |
|---|-----------|--------|---------|
| A01 | Broken Access Control | ✅ Sem achados | Roteamento protegido por sessão; sem bypass client-side encontrado |
| A02 | Cryptographic Failures | ⚠️ Crítico | REVIEW-001, REVIEW-002, REVIEW-003, REVIEW-006 |
| A03 | Injection | ✅ Sem achados | rawQuery usa parâmetros seguros (REVIEW-011 verificado) |
| A04 | Insecure Design | ✅ Sem achados | Arquitetura sem insegurança estrutural encontrada |
| A05 | Security Misconfiguration | ⚠️ Alto | REVIEW-003 |
| A06 | Vulnerable Components | ✅ Sem achados | Dependências atuais (supabase_flutter 2.10.2, riverpod 3.0.0) |
| A07 | Auth & Identification Failures | ⚠️ Médio | REVIEW-005, REVIEW-008 |
| A08 | Software/Data Integrity Failures | ℹ️ Info | REVIEW-012 (sem pinning) |
| A09 | Security Logging/Monitoring | ⚠️ Médio | REVIEW-004, REVIEW-009 |
| A10 | SSRF | ✅ Sem achados | URLs do Gemini e Supabase são constantes — sem SSRF |

---

## Roadmap de Remediação

### Sprint Urgente (24–72h)
| ID | Ação | Responsável |
|----|------|-------------|
| REVIEW-001 | Revogar chave Gemini no Google Cloud Console | DevOps/Lead |
| REVIEW-001 | Adicionar `env.json`/`.env` ao `.gitignore` e auditar histórico Git | Lead |
| REVIEW-006 | Atualizar `.gitignore` com padrões de secrets | Lead |

### Sprint Curto (7–14 dias)
| ID | Ação | Responsável |
|----|------|-------------|
| REVIEW-002 | Migrar header de autenticação Gemini de URL param para `x-goog-api-key` header | Dev |
| REVIEW-003 | Remover `defaultValue` das credenciais Supabase em `env.dart` | Dev |
| REVIEW-004 | Substituir `print()` por `debugPrint()` / `kDebugMode` guards | Dev |
| REVIEW-005 | Aumentar política de senha para 8+ caracteres | Dev |

### Sprint Regular (30 dias)
| ID | Ação | Responsável |
|----|------|-------------|
| REVIEW-007 | Adicionar `mounted` check no catch de `login_screen.dart` | Dev |
| REVIEW-008 | Implementar backoff client-side no login | Dev |
| REVIEW-009 | Integrar Crashlytics ou Sentry + FlutterError.onError | Dev |
| REVIEW-010 | Mover prompts Gemini para `assets/prompts/` | Dev |
| REVIEW-013 | Adicionar testes unitários para service layer (meta: 60%) | Dev/QA |
| REVIEW-014 | Adicionar `.catchError()` no `unawaited` sync call | Dev |

---

*Relatório gerado por Code Review & Security Audit Squad — Fraktal Softwares*  
*Fonte: análise estática — sem análise dinâmica nesta run*
