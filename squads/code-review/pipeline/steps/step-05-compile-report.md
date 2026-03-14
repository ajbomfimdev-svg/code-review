---
execution: inline
agent: renata-relatorio
inputFile: squads/code-review/pipeline/data/report-format.md
outputFile: squads/code-review/output/report.md
---

# Step 06: Compile Focused Report

## Context Loading

Load these files before executing:
- `squads/code-review/pipeline/data/review-type.md` — Selected review type (1=UI/UX, 2=Funcional, 3=Segurança)
- `squads/code-review/output/static-analysis.md` — Static findings from Carlos Crítico (if exists)
- `squads/code-review/output/dynamic-testing.md` — Dynamic findings from Bruno Browser (if exists)
- `squads/code-review/pipeline/data/report-format.md` — User's format choice from step-05
- `squads/code-review/pipeline/data/output-examples.md` — Reference report structure and examples
- `squads/code-review/output/review.md` — Vera's feedback (if this is a revision cycle)

## Instructions

### Review Type Scoping

Read `review-type.md` to determine the review type. The report MUST be focused exclusively on the
selected type. This produces lighter, more actionable reports.

#### Report Title Pattern
- UI/UX → `Relatório de UI/UX — {project name}`
- Funcional → `Relatório Funcional — {project name}`
- Segurança → `Relatório de Segurança — {project name}`

#### Report Content by Type

**UI/UX Report includes:**
- Executive Summary focused on user experience quality
- UX/UI findings: navigation, consistency, responsiveness, accessibility, states
- Positive observations about design and usability
- Recommendations prioritized by user impact
- No security findings, no code quality metrics

**Funcional Report includes:**
- Executive Summary focused on code quality and maintainability
- Quality metrics summary (complexity, LOC, coupling, cohesion, test coverage)
- Code smell findings and SOLID violations
- Recommendations prioritized by maintainability impact
- No security findings, no UX/UI findings

**Segurança Report includes:**
- Executive Summary focused on security posture
- OWASP Top 10:2025 coverage table
- Security findings with CWE, CVSS, attack vectors
- Authentication and authorization audit results
- Remediation roadmap prioritized by risk
- No code quality metrics, no UX/UI findings

### Process

1. If `review.md` exists: read it and note all required revisions. Address all in this version.

2. Adopt Renata Relatório's persona — structured, authoritative technical writer. Compile the
   report including ONLY findings from the selected review type:
   - Collect and tag findings from source analysis files
   - Deduplicate cross-source findings (merge Static + Dynamic findings for the same issue)
   - Assign global REVIEW-XXX IDs in severity order
   - Write the Executive Summary (scoped to the review type)
   - Build the findings summary table
   - Write all detailed findings in severity order
   - Add Positive Observations and Recommendations (scoped to the review type)
   - Add Methodology section

3. Apply format from `report-format.md`:
   - `1` or `md`: output as Markdown to `output/report.md`
   - `2` or `html`: output as HTML with CSS to `output/report.html`
   - `3` or `json`: output structured JSON to `output/report.json`
   - `4` or `all`: output all three formats

4. **Output filename convention**: When outputting, use a type-suffixed filename:
   - UI/UX → `report-uiux.{ext}`
   - Funcional → `report-funcional.{ext}`
   - Segurança → `report-seguranca.{ext}`
   This keeps reports from different review types separate in the output folder.

## Output Format

Complete professional report following the structure in `agents/renata-relatorio/tasks/compile-report.md`,
but scoped to the selected review type only.

## Quality Criteria

- [ ] Report title clearly identifies the review type
- [ ] Only findings relevant to the selected review type are included
- [ ] No findings from other review types leaked into the report
- [ ] Findings sorted: Critical → High → Medium → Low → Info
- [ ] Finding count in executive summary matches count of detailed REVIEW-XXX sections
- [ ] Output format matches selection from step-05
- [ ] If revision cycle: all items from required revisions checklist addressed
