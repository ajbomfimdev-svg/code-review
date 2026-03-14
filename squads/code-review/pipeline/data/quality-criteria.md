# Code Review — Quality Criteria & Thresholds

> Used by Carlos Crítico (severity calibration) and Vera Veredito (report scoring).

---

## Part 1: Code Quality Thresholds

### Cyclomatic Complexity (McCabe)

| Range | Assessment | Action |
|-------|-----------|--------|
| 1–10 | Simple, low risk | Pass |
| 11–20 | Moderate — review carefully | Flag as Low / Info |
| 21–50 | High complexity — refactor recommended | Flag as Medium |
| > 50 | Untestable — must refactor | Flag as High |

### Lines of Code (LOC) Per Unit

| Unit | Soft Limit | Hard Limit | Severity if Exceeded |
|------|-----------|------------|---------------------|
| Function / Method | 20 lines | 50 lines | Low → Medium |
| Class | 200 lines | 500 lines | Low → Medium |
| File / Module | 300 lines | 1000 lines | Info → Low |

### Test Coverage

| Coverage % | Assessment |
|-----------|------------|
| < 40% | Concerning | Medium finding |
| 40–70% | Acceptable baseline | Info |
| 70–80% | Good | Pass |
| 80–90% | High — typical target for critical systems | Pass |
| > 90% | Very high | Pass |

### Maintainability Index (MI)

| Score | Interpretation |
|-------|---------------|
| > 85 | High maintainability |
| 65–85 | Moderate |
| < 65 | Low — refactor recommended |

### Coupling & Cohesion

| Metric | Warning Threshold | Description |
|--------|------------------|-------------|
| Efferent Coupling (Ce) | > 10 per class | Too many external dependencies |
| Depth of Inheritance (DIT) | > 4 | Inheritance too deep |
| Number of Methods per Class (NOM) | > 20 | Likely Large Class smell |
| LCOM (Lack of Cohesion) | > 0.7 | Methods unrelated — split the class |

---

## Part 2: Security Severity Classification (CVSS-Aligned)

| Severity | CVSS Range | Definition | SLA |
|----------|-----------|------------|-----|
| **Critical** | 9.0–10.0 | Direct, immediate exploitability. RCE, full auth bypass, database dump with no prerequisites. Existential risk. | 24–72 hours |
| **High** | 7.0–8.9 | Significant vulnerability requiring some conditions (auth, non-default config). Major data exposure or privilege escalation. | 7–14 days |
| **Medium** | 4.0–6.9 | Exploitable with significant prerequisites. Limited scope. Information disclosure, limited privilege escalation. | 30 days |
| **Low** | 0.1–3.9 | Minor weakness. Limited impact, difficult exploitation, defense-in-depth issue. | 90 days |
| **Info** | N/A | Best practice observations, missing headers with minimal exploitability. | Next dev cycle |

### CVSS Dimensions (for severity calibration)

| Dimension | More Severe → Less Severe |
|-----------|--------------------------|
| Attack Vector | Network > Adjacent > Local > Physical |
| Attack Complexity | Low > High |
| Privileges Required | None > Low > High |
| User Interaction | None > Required |
| Scope | Changed > Unchanged |
| Impact (C/I/A) | High > Low > None |

---

## Part 3: Report Quality Scoring Rubric (for Vera Veredito)

Score each criterion 1–10. APPROVE requires all criteria ≥ 7 with no hard rejects.

| Criterion | 10 (Excellent) | 7 (Pass) | 4 (Fail) | Hard Reject? |
|-----------|---------------|---------|---------|-------------|
| **Executive Summary** | Non-technical, complete, standalone readable | Mostly accessible, minor jargon | Technical language, missing risk posture | No |
| **Scope Definition** | Explicit in/out-of-scope, methodology named | In-scope defined but out-of-scope missing | No scope section at all | **YES** |
| **Finding Completeness** | All findings have ID, severity, location, description, recommendation, code | Most findings complete, 1-2 minor gaps | Multiple findings missing IDs or locations | **YES if any finding missing ID** |
| **Severity Calibration** | All ratings match CVSS guidelines, consistent with impact descriptions | Minor calibration inconsistencies (±1 level) | Findings rated Critical with no remote exploitability, or High without impact statement | No |
| **Actionability** | Every High/Critical has corrected code snippet | Most findings have specific recommendations | Vague recommendations ("improve security") | **YES if any Critical/High has no recommendation** |
| **Format Validity** | Perfectly rendered Markdown/HTML/JSON | Minor formatting issues (1-2 broken tables) | Broken output, non-parseable JSON | No |
| **Remediation Roadmap** | Triaged into Quick Wins / Short-term / Long-term with timelines | Present but partially triaged | Missing entirely | **YES** |
| **Positive Observations** | 3+ specific controls working correctly listed | 1-2 observations present | Missing — report is purely negative | No |

### Verdict Decision Table

| Condition | Verdict |
|-----------|---------|
| All criteria ≥ 7, no hard rejects | APPROVE |
| Overall avg ≥ 7, 1-2 non-critical criteria 4-6 | CONDITIONAL APPROVE |
| Any criterion < 7 (non-critical) | REJECT |
| Any hard reject trigger fired | REJECT |
| 3+ revision cycles with same issues | ESCALATE to user |

---

## Part 4: UX/UI Quality Criteria (for Bruno Browser)

| Area | Pass Criteria | Fail Criteria |
|------|--------------|---------------|
| **Navigation** | All links functional, no dead ends, breadcrumbs present | Broken links, navigation loops, missing back navigation |
| **Error Messages** | Clear, specific, user-friendly, not exposing internals | Generic "Error occurred", or stack traces in UI |
| **Form Validation** | Inline validation with helpful messages, clear required fields | Only server-side errors, no fieldlevel feedback |
| **Responsiveness** | Functional at 375px mobile viewport | Layout broken below 768px |
| **Loading States** | Spinners/skeletons on async operations | UI freezes or gives no feedback during load |
| **Accessibility** | Inputs have labels, errors have aria-live, sufficient color contrast | Unlabeled inputs, color-only status indicators |
| **Consistency** | Uniform button styles, typography, and interaction patterns | Mixed UI component styles, inconsistent behavior |
