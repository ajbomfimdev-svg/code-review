---
task: "Compile Final Report"
order: 1
input:
  - static_analysis: "squads/code-review/output/static-analysis.md (if exists — read and note if absent)"
  - dynamic_testing: "squads/code-review/output/dynamic-testing.md (if exists — read and note if absent)"
  - format_selection: "squads/code-review/pipeline/data/report-format.md — user's format choice from step-04"
  - output_examples: "pipeline/data/output-examples.md — reference report structure"
  - review_feedback: "squads/code-review/output/review.md (on revision cycles — read Vera's required revisions)"
output:
  - report: "squads/code-review/output/report.md (plus .html and/or .json if multi-format selected)"
---

# Compile Final Report

Consolidate all findings from Carlos Crítico and/or Bruno Browser into a single professional report.
Deduplicate cross-source findings, structure by severity, and render in the user-selected format.
On revision cycles, read review.md and address all required revisions before recompiling.

## Process

1. **Check for revision context**: If `review.md` exists, read it first. Note all required revisions
   listed by Vera Veredito. These must be addressed before producing the new version of the report.

2. **Collect all findings**: Read static-analysis.md and dynamic-testing.md (whichever exist).
   Extract all REVIEW-XXX findings into a consolidated working list. Tag each with source
   ([Static], [Dynamic]).

3. **Deduplicate**: Identify findings from both sources describing the same vulnerability at the
   same location. Merge into a single entry: cite both sources, use the higher severity of the two,
   and combine the evidence (code snippet from static + reproduction steps from dynamic).

4. **Assign global sequential IDs**: Renumber all findings in severity order (Critical first) as
   REVIEW-001, REVIEW-002, etc. Note the original source IDs in parentheses for traceability.

5. **Write the Executive Summary** (1-2 pages, non-technical language):
   - Overall risk posture (Critical / High / Medium / Low) with 1-sentence justification
   - Finding count table by severity
   - Top 3-5 most critical issues described in plain business language (no jargon, no CVE numbers)
   - Positive observations: security controls and practices that are working correctly
   - Recommended immediate actions (prioritized and time-bounded)

6. **Build the findings summary table**: ID | Title | Severity | Source | Location | Status

7. **Write detailed findings**: One section per finding, ordered Critical → High → Medium → Low → Info.
   Each finding uses the standard format: ID, severity, CWE (if security), OWASP (if security),
   source tag, location, description, code/screenshot evidence, impact, recommendation.

8. **Write strategic recommendations**: 3-5 systemic improvements beyond individual findings
   (e.g., "Add SAST to CI/CD pipeline", "Implement security training for engineers",
   "Adopt dependency scanning with automated PR blocking on new CVEs").

9. **Build the Remediation Roadmap**:
   - **Quick Wins** (< 1 day): All Critical findings and any High with a simple parameterized
     query or configuration fix
   - **Short-term** (1-4 weeks): Medium findings and localized architectural improvements
   - **Long-term** (1+ months): Process changes, tooling adoption, security training initiatives

10. **Render in selected format**:
    - `md`: Output as Markdown with proper heading hierarchy and fenced code blocks
    - `html`: Complete HTML with inline CSS, severity color coding (Critical=red #dc2626,
      High=orange #ea580c, Medium=yellow #d97706, Low=blue #2563eb, Info=gray #6b7280)
    - `json`: Structured JSON with `meta`, `summary`, `findings` array, `recommendations` array
    - `all`: Generate all three formats as separate files

## Output Format

```markdown
# Code Review & Security Audit Report

**Project:** [Name] | **Date:** YYYY-MM-DD | **Classification:** Internal

---

## Executive Summary

[2-3 paragraphs in non-technical language covering risk posture, key findings, and positive observations]

**Overall Risk Posture:** 🔴 Critical / 🟠 High / 🟡 Medium / 🟢 Low

| Severity | Count |
|----------|-------|
| Critical | N |
| High | N |
| Medium | N |
| Low | N |
| Info | N |
| **Total** | **N** |

**Top Issues:** (plain language, no technical jargon)
1. [Business-impact description]
2. [Business-impact description]
3. [Business-impact description]

**Working Well:**
- [Positive observation 1]

**Immediate Actions:**
1. [Action + timeline]

---

## Scope

**Reviewed:** [Source code files or web app URL or both]
**Method:** Static Analysis / Dynamic Testing / Both
**Standards applied:** OWASP Top 10:2025, Google Engineering Practices, Fowler Code Smells
**Out of scope:** [Explicitly state what was not reviewed]

---

## Findings Summary

| ID | Title | Severity | Source | Location | Status |
|----|-------|---------|--------|---------|--------|
| REVIEW-001 | ... | Critical | Static | src/auth.py | Open |

---

## Detailed Findings

[One section per finding, ordered Critical → High → Medium → Low → Info]

---

## Positive Observations

- [Security control or practice working correctly]

---

## Strategic Recommendations

1. [Systemic improvement + expected impact]

---

## Remediation Roadmap

| Priority | Findings | Effort | Target Timeline |
|---------|---------|--------|----------------|
| Quick Wins | REVIEW-001, REVIEW-002 | < 1 day | This sprint |
| Short-term | REVIEW-003 through REVIEW-007 | 1-4 weeks | Next 30 days |
| Long-term | Architectural + process changes | 1+ months | Q2 2026 |

---

## Methodology

**Review date:** YYYY-MM-DD
**Analysts:** Carlos Crítico (static analysis), Bruno Browser (dynamic testing)
**Tools:** Playwright MCP (dynamic testing)
**Standards:** OWASP Top 10:2025, Google Engineering Practices, Martin Fowler's Code Smells
**Time period covered:** [date range tested]
```

## Output Example

See `pipeline/data/output-examples.md` Example 5 for a complete executive summary and Example 1-4
for individual finding formats.

## Quality Criteria

- [ ] Executive summary is written without technical jargon and can be read standalone
- [ ] All findings from input files are present — none have been dropped
- [ ] Cross-source duplicates are merged with both evidence sources cited
- [ ] Findings are ordered Critical → High → Medium → Low → Info
- [ ] Finding count in executive summary table matches count of REVIEW-XXX sections in detailed section
- [ ] Remediation Roadmap present with three tiers (Quick Wins / Short-term / Long-term)
- [ ] Output format is valid for the selected format type
- [ ] If revision cycle: all required revisions from review.md are addressed

## Veto Conditions

Reject and redo if ANY are true:
1. Finding count in executive summary table differs from number of REVIEW-XXX entries in the detailed section
2. Output format is invalid: broken Markdown tables, malformed HTML, non-parseable JSON
