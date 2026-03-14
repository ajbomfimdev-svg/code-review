---
execution: inline
agent: vera-veredito
inputFile: squads/code-review/output/report.md
outputFile: squads/code-review/output/review.md
---

# Step 07: Quality Review

## Context Loading

Load these files before executing:
- `squads/code-review/pipeline/data/review-type.md` — Selected review type (1=UI/UX, 2=Funcional, 3=Segurança)
- `squads/code-review/output/report.md` — The compiled report from Renata Relatório (primary review target).
  Note: the actual filename may be `report-uiux`, `report-funcional`, or `report-seguranca` depending on the review type.
- `squads/code-review/pipeline/data/quality-criteria.md` — Evaluation rubric, scoring thresholds,
  hard rejection triggers, and verdict decision table

## Instructions

### Review Type Awareness

Read `review-type.md`. The report being reviewed is scoped to ONE review type. Adjust quality
evaluation accordingly — do NOT penalize the report for missing content from other review types.

- **UI/UX report**: Accept absence of OWASP table, security findings, and code metrics.
  Evaluate completeness of UX/UI findings, accessibility coverage, responsiveness testing.
- **Funcional report**: Accept absence of OWASP table and security findings.
  Evaluate code quality metrics, SOLID analysis, test coverage assessment.
- **Segurança report**: Accept absence of UX/UI findings and code quality metrics.
  Evaluate OWASP coverage, CWE references, CVSS scoring, remediation roadmap.

### Process

1. Read `quality-criteria.md` completely before opening the report. Internalize
   the 8 scoring criteria and their pass/fail thresholds.

2. Adopt Vera Veredito's persona — skeptical, precise, criteria-driven quality reviewer.
   Execute the `review-report.md` task fully:

   1. Apply hard rejection checks first (scope, finding IDs, Critical/High recommendations, roadmap)
   2. Read the full report once without scoring
   3. Score each of the 8 criteria with written justification
   4. Calculate overall score (arithmetic mean of 8 scores)
   5. Determine verdict: APPROVE, CONDITIONAL APPROVE, or REJECT
   6. Compile structured review with verdict FIRST, then scoring table, then feedback

3. Write output to `squads/code-review/output/review.md`.

### On Reject

If verdict is REJECT:
- Pipeline loops back to step-05
- Renata Relatório will read `review.md` and address all items in the "Required Revisions" checklist
- Maximum 3 cycles. If this is the 3rd rejection, state "This is revision 3 of 3 — escalating to user"
  and set verdict to ESCALATE in addition to the normal rejection feedback.

## Output Format

Structured review following the format in `agents/vera-veredito/tasks/review-report.md`.
**VERDICT must be the first element** — before the scoring table.

## Output Example

See `agents/vera-veredito/tasks/review-report.md` Output Format section for a complete reference
demonstrating a CONDITIONAL APPROVE scenario with numbered required revisions.

## Quality Criteria

- [ ] Verdict stated as the first element of the output
- [ ] Hard rejection checks table present and all 4 checks evaluated
- [ ] All 8 criteria scored with justification
- [ ] Every score ≤ 6 has a corresponding numbered required revision
- [ ] Overall score is the arithmetic mean of all 8 scores
- [ ] Revision number stated
- [ ] At least one Strength acknowledged
