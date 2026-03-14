---
type: checkpoint
outputFile: squads/code-review/pipeline/data/report-format.md
---

# Step 04: Report Format Selection

A análise está concluída! Agora vou gerar o relatório.

---

## Escolha o formato do relatório:

**1. Markdown (.md)** — Padrão para desenvolvedores. Versionável no Git, renderiza nativamente no GitHub/GitLab. Ideal para uso interno da equipe.

**2. HTML** — Arquivo standalone com badges de severidade coloridos (Critical=vermelho, High=laranja, Medium=amarelo, Low=azul, Info=cinza). Abre em qualquer browser. Pode ser exportado para PDF diretamente pelo browser com Ctrl+P → "Salvar como PDF".

**3. JSON** — Formato estruturado legível por máquina. Importável para Jira, Linear ou GitHub Issues. Ideal se você quer automatizar o tracking de remediação.

**4. Todos os três** — Gera Markdown, HTML e JSON simultaneamente.

---

**➡️ Digite 1, 2, 3 ou 4 para escolher o formato.**

Opcionalmente, você também pode informar um **título personalizado** para o relatório
(ex: `3 — payments-api security audit 2026-03-13`).

Se não informar título, usarei o nome do projeto identificado na análise.
