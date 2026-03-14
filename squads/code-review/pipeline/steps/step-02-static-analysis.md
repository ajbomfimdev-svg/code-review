---
execution: inline
agent: carlos-critico
inputFile: squads/code-review/pipeline/data/review-input.md
outputFile: squads/code-review/output/static-analysis.md
---

# Step 03: Static Code Analysis

## Context Loading

Load these files before executing:
- `squads/code-review/pipeline/data/review-input.md` — Code provided by the user and review scope
- `squads/code-review/pipeline/data/review-type.md` — Selected review type (1=UI/UX, 2=Funcional, 3=Segurança)
- `squads/code-review/pipeline/data/research-brief.md` — OWASP Top 10:2025 with detection patterns
- `squads/code-review/pipeline/data/quality-criteria.md` — Code quality thresholds and CVSS severity classification
- `squads/code-review/pipeline/data/anti-patterns.md` — Code smell taxonomy and security anti-patterns

## Instructions

### Review Type Scoping

Read `review-type.md` to determine the focus area. Execute ONLY the phases relevant to the selected type:

#### If review type = 1 (UI/UX)
- If only source code was provided (no URL), write: "UI/UX review requires a running web application — static analysis skipped for UI/UX mode." and proceed.
- If source code is provided alongside a URL, analyze ONLY:
  - Frontend code structure and component organization
  - Accessibility attributes in templates/JSX (aria-*, alt, labels)
  - Responsive design patterns (media queries, flex/grid usage)
  - Error state handling in UI components
  - Loading state implementations
  - Form validation UX patterns
- Skip: OWASP, SOLID, cyclomatic complexity, test coverage, security patterns

#### If review type = 2 (Funcional)
- Phase 1: Map the codebase (surfaces, languages, entry points, dependencies)
- Phase 2: Quality analysis pass (metrics, code smells, SOLID violations, Clean Code)
  - Cyclomatic complexity
  - LOC per function/class/file
  - Code smells (Bloaters, OO Abusers, Change Preventers, Dispensables, Couplers)
  - SOLID principle compliance
  - DRY compliance
  - Test coverage analysis
  - Maintainability metrics
- Phase 3: Document each finding in the REVIEW-XXX standard format
- Phase 4: Produce summary table
- Skip: OWASP security categories, vulnerability detection, CVSS scoring

#### If review type = 3 (Segurança)
- Phase 1: Map the codebase (surfaces, languages, entry points, dependencies)
- Phase 2: Security analysis pass (all 10 OWASP Top 10:2025 categories — explicitly check each)
  - A01: Broken Access Control
  - A02: Security Misconfiguration
  - A03: Software Supply Chain Failures
  - A04: Cryptographic Failures
  - A05: Injection
  - A06: Insecure Design
  - A07: Identification and Authentication Failures
  - A08: Software and Data Integrity Failures
  - A09: Security Logging and Monitoring Failures
  - A10: Server-Side Request Forgery
- Phase 3: Document each finding in the REVIEW-XXX standard format with CWE and CVSS
- Phase 4: Produce summary table and OWASP coverage table
- Skip: Code quality metrics, code smells, SOLID, maintainability

### Process

1. Read `review-input.md`. If only a web app URL was provided (no source code), write a minimal
   `static-analysis.md` with the note: "No source code provided — static analysis skipped." and proceed.

2. Adopt Carlos Crítico's persona — precise, neutral, and evidence-based. Execute the analysis
   scoped to the selected review type as defined above.

3. Write output to `squads/code-review/output/static-analysis.md`.

## Output Format

A complete `static-analysis.md` following the format in `agents/carlos-critico/tasks/analyze-code.md`,
but containing ONLY findings relevant to the selected review type.

Include a header indicating the review type:
```
# Static Analysis Report — [UI/UX | Funcional | Segurança]
```

## Quality Criteria

### For UI/UX reviews:
- [ ] All frontend components analyzed for accessibility
- [ ] Responsive design patterns documented
- [ ] Error/loading/empty states evaluated

### For Funcional reviews:
- [ ] Quality metrics include measured values with threshold comparison
- [ ] Every finding has a code snippet AND a corrected recommendation
- [ ] Finding summary table counts match actual REVIEW-XXX entries

### For Segurança reviews:
- [ ] All 10 OWASP Top 10:2025 categories present in the coverage table with explicit Checked status
- [ ] Every security finding includes CWE number and OWASP category reference
- [ ] Every finding has a vulnerable code snippet AND a corrected code recommendation
- [ ] Finding summary table counts match actual REVIEW-XXX entries in the document
