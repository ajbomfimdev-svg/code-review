# Code Review — Domain Framework

> Operational framework for the code-review squad.
> Based on: OWASP Secure Code Review Guide, Google Engineering Practices, NIST SSDF

---

## Part 1: Static Code Review Framework

### Phase 1 — Preparation & Mapping
1. Identify all source files, languages, and frameworks in scope
2. Map all entry points: HTTP endpoints, CLI arguments, file processors, event handlers
3. List all third-party dependencies and check for known CVEs
4. Note existing security controls (auth middleware, validation layers, encryption)

### Phase 2 — Quality Analysis Pass
For each file and function:
1. Measure cyclomatic complexity (flag > 10; reject > 20)
2. Count method LOC (flag > 20; reject > 50) and class LOC (flag > 200; reject > 500)
3. Identify code smells: Bloaters, OO Abusers, Change Preventers, Dispensables, Couplers
4. Check SOLID principle compliance (SRP, OCP, LSP, ISP, DIP)
5. Verify DRY compliance (no substantial code duplication)
6. Check test file presence and coverage estimate

### Phase 3 — Security Analysis Pass
Check each OWASP Top 10:2025 category in order:
1. **A01** — Missing authorization checks, IDOR patterns, CORS misconfigs
2. **A02** — Debug mode in production, default credentials, XXE, missing headers
3. **A03** — Unpinned dependencies, unsigned artifacts, outdated packages with CVEs
4. **A04** — Weak hashing (MD5/SHA1 for passwords), hardcoded keys, weak PRNG, ECB mode
5. **A05** — String concatenation in SQL/shell/HTML, untrusted URL fetch
6. **A06** — No rate limiting by design, business logic trust of client data
7. **A07** — Session management, token entropy, logout invalidation, JWT alg:none
8. **A08** — Insecure deserialization (ObjectInputStream, pickle.loads)
9. **A09** — Missing security event logging, PII in logs
10. **A10** — Empty catch blocks, fail-open defaults, DB errors in HTTP responses

### Phase 4 — Finding Documentation
For each finding:
1. Assign severity: Critical / High / Medium / Low / Info (based on CVSS)
2. Record: file path, function name, line number
3. Write description: what is wrong and why it matters
4. Include vulnerable code snippet
5. Document impact: what an attacker or user experiences
6. Provide recommendation with corrected code snippet
7. Reference CWE number and OWASP category

### Phase 5 — Summary Compilation
1. Count findings by severity level
2. Produce OWASP coverage table (all 10 categories checked/cleared)
3. Note key positive observations (security controls that ARE working)

---

## Part 2: Dynamic Web Application Testing Framework

### Phase 1 — Authentication & Login
1. Navigate to the application URL
2. Attempt login with provided credentials
3. Confirm successful authentication (dashboard visible, no error message)
4. Screenshot authenticated state
5. Inspect session cookie attributes (httpOnly, Secure, SameSite, expiry)

### Phase 2 — Surface Mapping
1. Follow all navigation links from the authenticated homepage
2. Discover routes via: main nav, sidebar, dropdowns, footer, API calls
3. For each discovered page, record: URL, title, forms, URL parameters, auth requirement
4. Use browser_network_requests to capture API endpoints not visible in the UI

### Phase 3 — UX/UI Evaluation
For each page:
1. **Navigation**: All links functional? No dead ends? Back button works?
2. **Error handling**: Trigger form validation errors — messages clear and helpful?
3. **Consistency**: Buttons, tables, and forms consistent across pages?
4. **Responsiveness**: Resize to 375px mobile viewport — layout intact?
5. **Loading states**: Async operations show spinners or skeleton screens?
6. **Accessibility**: Form inputs have visible labels? Error messages use aria attributes?

### Phase 4 — Authentication Security Testing
1. After login, test logout: attempt direct URL access to authenticated page — blocked?
2. Test login error messages: "wrong username" vs "wrong password" differentiated? (enumeration risk)
3. Check for rate limiting on login: does the app lock out after N failed attempts?
4. Verify session token is not present in URL parameters

### Phase 5 — Authorization Testing
1. Identify all resource IDs in URLs (e.g., `/users/123`, `/orders/456`)
2. Modify IDs to sequential values — can you access other users' resources? (IDOR)
3. For each authenticated page, attempt direct URL access without a valid session
4. Test for horizontal privilege escalation (regular user accessing another user's data)
5. Test for vertical privilege escalation (regular user accessing admin functions)

### Phase 6 — Injection Surface Testing
For each form input and URL parameter:
1. Test XSS: `<script>alert(1)</script>` — does it execute or get reflected?
2. Test SQL: `' OR 1=1--` in text inputs — does the app error or behave unexpectedly?
3. Test path traversal: `../../../etc/passwd` in file upload names or path parameters
4. Test boundary: 500+ character string — does the app crash or handle gracefully?

### Phase 7 — Error Message Analysis
1. Navigate to a non-existent URL (trigger 404) — what does the error page reveal?
2. Submit malformed input (trigger 500) — does the stack trace or DB schema appear?
3. Attempt access without credentials (trigger 401/403) — does it reveal technology stack?

---

## Part 3: Report Structure Framework

### Mandatory Sections (in order)
1. Cover / Header (project name, date, classification, prepared by/for)
2. Executive Summary (non-technical, 1-2 pages max)
3. Scope and Methodology (what was reviewed, what was not, tools used)
4. Findings Summary Table (ID | Title | Severity | Source | Location | Status)
5. Detailed Findings (ordered Critical → High → Medium → Low → Info)
6. Positive Observations
7. Strategic Recommendations
8. Remediation Roadmap (Quick Wins / Short-term / Long-term)
9. Methodology Notes (time period, tools, standards applied)

### Finding Format
```
Finding ID:    REVIEW-XXX
Title:         [Short, specific title]
Severity:      Critical / High / Medium / Low / Info
CWE:           CWE-XXX — [Name]
OWASP:         AXX:2025 — [Category Name]
Source:        [Static] / [Dynamic] / [Both]
Location:      [file/path → function() (line N)] or [URL → form field]

Description:   [What is wrong and why]
Vulnerable Code / Screenshot: [snippet or reference]
Impact:        [What an attacker or user can do]
Recommendation: [Specific fix with corrected code or configuration]
References:    [CWE link, OWASP Cheat Sheet, CVE]
Status:        Open
```

### Executive Summary Structure
1. Overview: what was reviewed and when (2-3 sentences)
2. Overall Risk Assessment: one of Critical / High / Medium / Low with 1-sentence justification
3. Key Findings: top 3-5 in plain language (no technical jargon)
4. Positive Observations: 1-3 things working correctly
5. Recommended Actions: prioritized, time-bound
6. Conclusion: forward-looking statement on improving security posture

### Remediation Timeline SLAs

| Severity | SLA |
|----------|-----|
| Critical | 24-72 hours |
| High | 7-14 days |
| Medium | 30 days |
| Low | 90 days |
| Info | Next development cycle |
