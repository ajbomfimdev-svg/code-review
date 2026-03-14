---
task: "Comprehensive Code Analysis"
order: 1
input:
  - code_input: "Source code files or paste from step-01 checkpoint (review-input.md)"
  - research_brief: "pipeline/data/research-brief.md — OWASP Top 10:2025 with detection patterns"
  - quality_criteria: "pipeline/data/quality-criteria.md — metric thresholds and severity classification"
  - anti_patterns: "pipeline/data/anti-patterns.md — code smell taxonomy and security anti-patterns"
output:
  - static_analysis: "squads/code-review/output/static-analysis.md — structured findings document"
---

# Comprehensive Code Analysis

Perform a complete static analysis of provided source code covering code quality, architectural
compliance, and security vulnerabilities. Produce a structured findings document for the report compiler.

## Process

1. **Map the codebase**: List all files, languages, frameworks, and entry points. Identify
   third-party dependencies. Count approximate lines of code per file. Note which architectural
   layers are present (controllers, services, repositories, models, utils, etc.).

2. **Quality analysis pass** — for each file and function:
   - Measure cyclomatic complexity (flag > 10, reject > 20 — cite actual measured value)
   - Check method LOC (flag > 20, hard limit 50) and class LOC (flag > 200, hard limit 500)
   - Identify all code smells from the anti-patterns.md taxonomy: Bloaters, OO Abusers,
     Change Preventers, Dispensables, Couplers — explicit checklist per category
   - Verify SOLID principles: SRP, OCP, LSP, ISP, DIP — cite violations with location
   - Check DRY compliance (identify duplicate logic blocks)
   - Estimate test coverage presence (are test files present? what percentage of modules?)

3. **Security analysis pass** — check ALL 10 OWASP Top 10:2025 categories explicitly:
   - **A01** — authorization checks present on every sensitive operation? IDOR patterns?
   - **A02** — debug mode flags in production? default credentials? XXE protection? security headers?
   - **A03** — dependency versions pinned? known CVEs? integrity verification on downloads?
   - **A04** — password hashing algorithm? salt present? hardcoded secrets? PRNG quality? ECB mode?
   - **A05** — string concatenation in SQL/shell/HTML? untrusted URL fetched? template injection?
   - **A06** — rate limiting present by design? business logic trusting client-supplied values?
   - **A07** — session token entropy? session invalidated on logout? JWT algorithm validation?
   - **A08** — insecure deserialization (ObjectInputStream, pickle.loads, eval on user data)?
   - **A09** — security events logged? PII absent from logs? logs tamper-protected?
   - **A10** — empty catch blocks? fail-open exception defaults? error messages disclose internals?

4. **Write each finding** using the standard format:
   - Finding ID (REVIEW-001, 002, ... in discovery order — will be renumbered by Renata)
   - Title, Severity (per CVSS thresholds in quality-criteria.md), CWE number, OWASP category
   - Location: exact `file.py → function_name()` (line N)
   - Description: what is wrong and why this is a problem
   - Vulnerable code snippet (the actual offending lines)
   - Impact: what an attacker or user experiences as a result
   - Recommendation: specific fix with corrected code snippet
   - Reference links: CWE, OWASP Cheat Sheet

5. **Produce summary table**: count findings by severity AND by category; produce OWASP coverage
   table marking each of the 10 categories as either "Finding(s): REVIEW-XXX" or "Checked — None".

## Output Format

```markdown
# Static Code Analysis — [Project / File Name]

**Analyzed by:** Carlos Crítico | **Date:** YYYY-MM-DD
**Scope:** [Files reviewed, total LOC]

## Surface Map

| File | Language | LOC | Entry Points |
|------|----------|-----|-------------|
| src/api/users.py | Python | 230 | GET /users, POST /users |

## Finding Summary

| Severity | Count |
|----------|-------|
| Critical | N |
| High | N |
| Medium | N |
| Low | N |
| Info | N |
| **Total** | **N** |

## Findings

### REVIEW-001 — [Title]

**Severity:** Critical/High/Medium/Low/Info
**CWE:** CWE-XXX — [Name]
**OWASP:** A0X:2025 — [Category]
**Location:** `src/file.py` → `function_name()` (line N)

**Description:** [What is wrong and why]

**Vulnerable Code:**
```[language]
[offending code snippet]
```

**Impact:** [What an attacker or user can do as a result]

**Recommendation:**
```[language]
[corrected code snippet]
```

**References:**
- [OWASP link]
- [CWE link]

---

## OWASP Top 10:2025 Coverage

| Category | Status | Findings |
|----------|--------|---------|
| A01:2025 Broken Access Control | ✅ Checked | REVIEW-003 |
| A02:2025 Security Misconfiguration | ✅ Checked | None |
| A03:2025 Supply Chain Failures | ✅ Checked | REVIEW-007 |
| A04:2025 Cryptographic Failures | ✅ Checked | REVIEW-001 |
| A05:2025 Injection | ✅ Checked | REVIEW-002 |
| A06:2025 Insecure Design | ✅ Checked | None |
| A07:2025 Authentication Failures | ✅ Checked | None |
| A08:2025 Data Integrity Failures | ✅ Checked | None |
| A09:2025 Logging Failures | ✅ Checked | REVIEW-006 |
| A10:2025 Exception Handling | ✅ Checked | REVIEW-005 |
```

## Output Example

See `pipeline/data/output-examples.md` for a complete example with 2 findings demonstrating
the expected format and depth (Examples 1, 2, and 3).

## Quality Criteria

- [ ] All 10 OWASP Top 10:2025 categories present in coverage table with explicit Checked status
- [ ] Every security finding includes CWE number and OWASP category
- [ ] Every finding has a vulnerable code snippet AND a corrected code snippet
- [ ] All quality metric findings include measured values with threshold comparison
- [ ] Finding summary table counts match actual number of REVIEW-XXX entries
- [ ] Surface map covers all files in the provided scope

## Veto Conditions

Reject and redo if ANY are true:
1. Any OWASP Top 10 category is absent from the coverage table (incomplete security review)
2. Any Critical or High finding has no vulnerable code snippet (finding is unverifiable)
