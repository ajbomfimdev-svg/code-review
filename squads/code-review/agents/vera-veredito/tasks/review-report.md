---
task: "Review Final Report"
order: 1
input:
  - report: "squads/code-review/output/report.md (or .html / .json per selected format)"
  - quality_criteria: "pipeline/data/quality-criteria.md — evaluation rubric and scoring thresholds"
output:
  - review: "squads/code-review/output/review.md"
---

# Review Final Report

Evaluate the compiled report against the squad's quality criteria. Score all 8 criteria,
apply hard rejection checks, determine verdict, and provide numbered actionable revision requirements.

## Process

1. **Load criteria first**: Read `pipeline/data/quality-criteria.md` completely before opening
   the report. Know what "good" looks like before evaluating.

2. **Read the full report once** without scoring. First pass is for comprehension and initial
   impressions. Note sections that catch attention (positive or negative) but do not score yet.

3. **Apply hard rejection checks** (check these first — any one triggers immediate REJECT):
   - [ ] Is there a Scope section? (Missing → REJECT)
   - [ ] Do ALL findings have a REVIEW-XXX ID? (Any missing → REJECT)
   - [ ] Do ALL Critical and High findings have remediation recommendations?
         (Any missing recommendation → REJECT)
   - [ ] Is there a Remediation Roadmap section? (Missing → REJECT)

4. **Score each criterion** (1–10, with written justification citing specific section/finding):
   - **Executive Summary** — non-technical, complete, standalone readable?
   - **Scope Definition** — explicit in/out-of-scope, methodology named?
   - **Finding Completeness** — every REVIEW-XXX has ID, severity, location, description, recommendation?
   - **Severity Calibration** — ratings match CVSS guidelines and impact descriptions?
   - **Actionability** — every High/Critical has a code-level fix recommendation (not just advice)?
   - **Format Validity** — output well-formed and renderable for selected format?
   - **Remediation Roadmap** — present and triaged into Quick Wins / Short-term / Long-term?
   - **Positive Observations** — at least one section with working practices noted?

5. **Calculate overall score**: arithmetic mean of the 8 criteria scores.

6. **Determine verdict**:
   - APPROVE: all criteria ≥ 7, no hard rejects triggered
   - CONDITIONAL APPROVE: overall avg ≥ 7 but 1-2 non-critical criteria between 4-6, no hard rejects
   - REJECT: any criterion < 7, OR any hard rejection trigger fired

7. **Compile review output** with: verdict first, hard rejection checks, scoring table, detailed
   feedback per criterion, numbered required revisions checklist, non-blocking suggestions, and
   at least one acknowledged strength.

## Output Format

```markdown
# Report Review

**Reviewer:** Vera Veredito | **Date:** YYYY-MM-DD | **Revision:** N of 3

---

## VERDICT: APPROVE / REJECT / CONDITIONAL APPROVE

---

## Hard Rejection Checks

| Check | Result |
|-------|--------|
| Scope section present | ✅ / ❌ FAIL |
| All findings have REVIEW-XXX ID | ✅ / ❌ FAIL — REVIEW-005 missing ID |
| All Critical/High have recommendations | ✅ / ❌ FAIL — REVIEW-001 has no recommendation |
| Remediation Roadmap present | ✅ / ❌ FAIL |

---

## Scoring Table

| Criterion | Score | Justification |
|-----------|-------|---------------|
| Executive Summary | 8/10 | Non-technical and complete. "Top Issues" section clearly explains business risk. |
| Scope Definition | 9/10 | Explicit in/out-of-scope. Methodology section names OWASP and Google practices. |
| Finding Completeness | 6/10 | REVIEW-003 missing location (line number). REVIEW-007 has no CWE reference. |
| Severity Calibration | 8/10 | Ratings consistent with CVSS. REVIEW-002 at High is correctly calibrated for network-accessible SQL injection with authenticated prerequisite. |
| Actionability | 5/10 | REVIEW-004 recommendation reads "improve access control" — no code example. |
| Format Validity | 10/10 | Markdown renders cleanly. Tables properly formatted. |
| Remediation Roadmap | 8/10 | All three tiers present with timeline estimates. |
| Positive Observations | 7/10 | Two observations noted. Could be more specific about CSRF implementation. |
| **OVERALL** | **7.6/10** | |

---

## Required Revisions (fix before re-submission)

1. **REVIEW-003**: Add the exact line number to the Location field. Currently reads "src/db/queries.py → search_users()" — must include "(line N)".
2. **REVIEW-007**: Add CWE number to the finding header. Reference CWE-916 for password hashing issues.
3. **REVIEW-004**: Replace "improve access control" with a specific code-level recommendation showing an ownership check pattern (e.g., `if resource.owner_id != current_user.id: return 403`).

---

## Non-Blocking Suggestions

- The Positive Observations section mentions "CSRF tokens present" — consider adding a code snippet showing the implementation (e.g., Django's `{% csrf_token %}`) to help the team understand what correct implementation looks like.
- The strategic recommendations could include a timeline estimate for each item.

---

## Strengths

- The Executive Summary is excellent: it explains all three critical issues in plain language and directly quantifies the business risk ("any authenticated user can access all invoices"). This is ready to present to a non-technical CTO.
- The Remediation Roadmap correctly identifies the bcrypt migration as a Quick Win — the implementation note that existing sessions are unaffected is an important practical detail.
```

## Output Example

The output example above demonstrates a CONDITIONAL APPROVE scenario with 3 required revisions and
2 non-blocking suggestions. Note the verdict appears as the FIRST element, before the scoring table.

## Quality Criteria

- [ ] Verdict (APPROVE/REJECT/CONDITIONAL APPROVE) is the first element of the output
- [ ] Hard rejection checks table is present and all 4 checks explicitly evaluated
- [ ] All 8 scoring criteria have scores with written justification citing specific section or finding
- [ ] Every score ≤ 6 has a corresponding numbered required revision with exact location
- [ ] Overall score is the arithmetic mean of the 8 individual scores
- [ ] Revision number stated (Revision N of 3)
- [ ] At least one Strength acknowledged regardless of verdict

## Veto Conditions

Reject and redo if ANY are true:
1. Verdict appears anywhere other than the first element of the output (before scoring table)
2. Any score has no written justification explaining why that score was assigned
