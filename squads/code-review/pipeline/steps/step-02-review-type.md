---
type: checkpoint
outputFile: squads/code-review/pipeline/data/review-type.md
---

# Step 02: Seleção do Tipo de Revisão

Ótimo! Recebi o código/aplicação para análise.

Para manter o processo mais focado e eficiente, cada tipo de revisão é executado separadamente e gera seu próprio relatório.

---

## Qual tipo de revisão deseja executar agora?

### 🎨 1. UI/UX
Avaliação de interface e experiência do usuário:
- Navegação e fluxos de usuário
- Consistência visual (botões, tipografia, espaçamentos)
- Responsividade (desktop, tablet, mobile)
- Acessibilidade (labels, contraste, aria attributes)
- Estados de loading, erro e vazio
- Mensagens de feedback e validação de formulários

### ⚙️ 2. Funcional
Revisão de qualidade de código e funcionamento:
- Code smells e complexidade (ciclomática, LOC, acoplamento)
- Violações SOLID e Clean Code
- Cobertura de testes
- Lógica de negócio e edge cases
- Tratamento de erros e exceções
- Métricas de manutenibilidade

### 🔒 3. Segurança
Auditoria de segurança completa:
- OWASP Top 10:2025 (todas as 10 categorias)
- Autenticação e gerenciamento de sessão
- Controle de acesso e autorização (IDOR, privilege escalation)
- Injeção (SQL, XSS, command injection)
- Exposição de dados sensíveis e credenciais
- Configurações de segurança (headers, CORS, cookies)

---

**➡️ Digite 1, 2 ou 3 para escolher o tipo de revisão.**

> 💡 Após concluir uma revisão, você poderá executar outro tipo sobre o mesmo código/aplicação.
