---
execution: subagent
agent: bruno-browser
inputFile: squads/code-review/pipeline/data/review-input.md
outputFile: squads/code-review/output/dynamic-testing.md
model_tier: powerful
---

# Step 04: Dynamic Web Application Testing

## Context Loading

Load these files before executing:
- `squads/code-review/pipeline/data/review-input.md` — Web app URL, credentials, test scope
- `squads/code-review/pipeline/data/review-type.md` — Selected review type (1=UI/UX, 2=Funcional, 3=Segurança)
- `squads/code-review/pipeline/data/domain-framework.md` — Part 2: Dynamic testing framework
- `squads/code-review/pipeline/data/research-brief.md` — OWASP runtime vulnerability detection patterns

## Instructions

### Review Type Scoping

Read `review-type.md` to determine the focus area. Execute ONLY the phases relevant to the selected type:

#### If review type = 1 (UI/UX)
- Phase 1: Login and session establishment (confirm success)
- Phase 2: Application surface mapping (all pages, navigation flows)
- Phase 3: **Full UX/UI evaluation** per page:
  - Navigation: All links functional? No dead ends? Back button works?
  - Error handling: Trigger form validation errors — messages clear and helpful?
  - Consistency: Buttons, tables, and forms consistent across pages?
  - Responsiveness: Resize to 375px mobile viewport — layout intact?
  - Loading states: Async operations show spinners or skeleton screens?
  - Accessibility: Form inputs have visible labels? Error messages use aria? Contrast OK?
  - Visual hierarchy: Clear headings, spacing, and content grouping?
  - Empty states: What happens when lists/tables have no data?
  - Feedback: Do actions (save, delete, submit) show confirmation to the user?
- Skip: Security testing, injection payloads, IDOR, auth/session security testing

#### If review type = 2 (Funcional)
- Phase 1: Login and session establishment (confirm success)
- Phase 2: Application surface mapping (all pages, forms, API endpoints)
- Phase 3: **Functional testing** per page:
  - Form validation: Required fields enforced? Format validation works? Min/max values?
  - CRUD operations: Create, read, update, delete all work correctly?
  - Edge cases: Empty submissions, special characters, very long inputs
  - Error handling: Proper error messages for invalid operations?
  - Navigation flows: Complete workflows from start to finish
  - Data integrity: Does saved data display correctly when retrieved?
  - API responses: Status codes correct? Error responses well-structured?
- Skip: Security testing, injection payloads, IDOR, auth security, XSS

#### If review type = 3 (Segurança)
- Phase 1: Login and session establishment (confirm success, capture authenticated state)
- Phase 2: Application surface mapping (all pages, forms, URL parameters, API endpoints)
- Phase 3: **Security testing**:
  - Authentication & session security testing (cookies, session invalidation)
  - Authorization testing (IDOR, privilege escalation, direct URL access)
  - Injection surface testing (XSS, SQL hint, path traversal, boundary)
  - Error message analysis (information disclosure)
  - CORS and security headers verification
  - Token security (JWT inspection, entropy)
- Skip: UX/UI evaluation, functional validation, responsiveness

### Process

1. Read `review-input.md`. If only source code was provided (no URL or credentials), write a
   minimal `dynamic-testing.md` with the note: "No web app URL provided — dynamic testing skipped."
   and proceed.

2. Adopt Bruno Browser's persona — methodical tester. Execute the testing scoped to the selected
   review type as defined above.

3. Use Playwright MCP tools throughout:
   - `browser_navigate` — page navigation
   - `browser_click` — interact with elements
   - `browser_fill_form` — fill form inputs (including login credentials)
   - `browser_snapshot` — capture screenshots
   - `browser_evaluate` — run JS to inspect cookies, DOM state
   - `browser_network_requests` — capture API calls

4. Write findings with IDs starting from REVIEW-101 to avoid collision with Step 03 static findings.

5. Mask all credentials in output (`***`). Never include real passwords or full emails.

6. Write output to `squads/code-review/output/dynamic-testing.md`.

## Output Format

A complete `dynamic-testing.md` following the format in `agents/bruno-browser/tasks/test-webapp.md`,
but containing ONLY findings relevant to the selected review type.

Include a header indicating the review type:
```
# Dynamic Testing Report — [UI/UX | Funcional | Segurança]
```

## Quality Criteria

### For UI/UX reviews:
- [ ] Complete surface map present
- [ ] Every page evaluated for navigation, consistency, responsiveness, accessibility
- [ ] Mobile viewport (375px) tested for each major page
- [ ] Empty states and loading states documented
- [ ] All credentials masked as `***`

### For Funcional reviews:
- [ ] Complete surface map present
- [ ] All forms tested with valid and invalid inputs
- [ ] CRUD workflows verified end-to-end
- [ ] Edge cases tested (empty, long, special characters)
- [ ] All credentials masked as `***`

### For Segurança reviews:
- [ ] Login success or failure documented as first item
- [ ] Complete surface map present
- [ ] Authentication and session audit table fully completed
- [ ] All resource ID types tested for IDOR
- [ ] XSS payload tested in at least one form input per page
- [ ] All credentials masked as `***`
- [ ] Finding IDs start from REVIEW-101
