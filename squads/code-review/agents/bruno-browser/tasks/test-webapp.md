---
task: "Dynamic Web Application Testing"
order: 1
input:
  - webapp_url: "URL of the web application to test (from review-input.md)"
  - credentials: "Username and password for login (from review-input.md) — use as-is, never store unmasked"
  - scope: "Test scope definition from step-01 checkpoint"
  - domain_framework: "pipeline/data/domain-framework.md — dynamic testing framework (Part 2)"
  - research_brief: "pipeline/data/research-brief.md — OWASP runtime detection patterns"
output:
  - dynamic_testing: "squads/code-review/output/dynamic-testing.md"
---

# Dynamic Web Application Testing

Browser-based grey-box testing of a live web application. Authenticate, map the complete
application surface, evaluate UX/UI, and execute security tests on all discovered entry points.
Use Playwright MCP tools throughout: `browser_navigate`, `browser_click`, `browser_fill_form`,
`browser_snapshot`, `browser_evaluate`, `browser_network_requests`.

## Process

1. **Login and session establishment**:
   - Navigate to the provided URL with `browser_navigate`
   - Locate the login form and fill with provided credentials using `browser_fill_form`
   - Submit and confirm successful login (redirected to dashboard/home, user-specific content visible)
   - Capture screenshot of authenticated state with `browser_snapshot`
   - Inspect session cookie attributes via `browser_evaluate`: httpOnly, Secure, SameSite, expiry

2. **Application surface mapping**:
   - Follow all navigation links from home (main nav, sidebar, dropdown menus, footer)
   - Use `browser_network_requests` to capture API endpoints called during navigation
   - For each discovered page, record: URL, page title, forms present, URL parameters, auth required
   - Continue until no new URLs are discovered (or scope limit reached)

3. **UX/UI evaluation** — for each page:
   - **Navigation**: Are all links/buttons functional? Any dead ends? Does back navigation work?
   - **Error messages**: Trigger validation errors — are they clear, helpful, non-technical?
   - **Consistency**: Are button styles, typography, and form patterns consistent across pages?
   - **Responsiveness**: Use `browser_resize` to 375px width — does layout remain usable?
   - **Loading states**: Do async operations show spinners, skeletons, or disabled states?
   - **Accessibility**: Do form inputs have visible labels? Are error messages screen-reader friendly?

4. **Authentication & session security testing**:
   - After testing, perform logout and attempt direct URL access to an authenticated page
     — confirm session is invalidated server-side (should return 401/403 or redirect to login)
   - Test login error messages: do they distinguish "wrong username" from "wrong password"?
     (If yes: username enumeration risk — flag as Low)
   - Test rate limiting on login: attempt 10+ failed logins — does lockout or delay trigger?

5. **Authorization testing (IDOR)**:
   - Identify all resource IDs in discovered URLs (e.g., `/contacts/123`, `/invoices/456`)
   - Modify IDs to sequential values — does the app return another user's data?
   - Attempt direct URL access to admin or elevated-permission pages without being that role

6. **Injection surface testing** — for each form input and URL parameter:
   - XSS: submit `<script>alert('xss-test')</script>` — does it execute or reflect unencoded?
   - SQL hint: submit `' OR 1=1--` in text inputs — does the app error unusually?
   - Path traversal: in any file input or path parameter, try `../../../etc/passwd`
   - Boundary: submit 500+ character string — does the app crash or handle gracefully?

7. **Error message analysis**:
   - Navigate to a non-existent URL (404) — does error page expose technology or file paths?
   - Submit malformed input to trigger 500 — does stack trace or DB schema appear in response?
   - Attempt access to authenticated pages without session (401/403) — tech stack visible?

8. **Write findings** using the standard format: REVIEW-1XX IDs (starting REVIEW-101),
   severity, CWE, OWASP category, source tag [Dynamic], reproduction steps with exact URLs
   and actions, expected vs. actual behavior, impact, recommendation. Mask all credentials.

## Output Format

```markdown
# Dynamic Web App Testing — [Application Name]

**Tested by:** Bruno Browser | **Date:** YYYY-MM-DD
**Target:** [URL] | **Method:** Grey-box (authenticated)
**Login:** [user***@domain] | **Status:** ✅ Success / ❌ Failed

## Application Surface Map

| # | URL | Page Title | Forms | URL Params | Auth Required |
|---|-----|-----------|-------|-----------|--------------|
| 1 | /dashboard | Dashboard | - | - | ✅ |
| 2 | /contacts | Contact List | Search | ?q, ?page | ✅ |

**Total pages discovered:** N | **Forms:** N | **URL parameters:** N

## Authentication & Session Audit

| Check | Result |
|-------|--------|
| Login successful | ✅ / ❌ |
| Logout invalidates server session | ✅ / ❌ |
| Session cookie: httpOnly | ✅ / ❌ |
| Session cookie: Secure flag | ✅ / ❌ |
| Session cookie: SameSite |  Strict / Lax / None / Missing |
| Login error distinguishes user vs. password | ✅ (safe) / ❌ (enumeration risk) |
| Rate limiting on login | ✅ / ❌ |

## UX/UI Findings

### REVIEW-10X — [UX/UI Issue Title]
[Standard finding format with [UX] or [UI] source tag]

## Security Findings

### REVIEW-10X — [Security Issue Title]
[Standard finding format with [Dynamic] source tag]

## OWASP Dynamic Coverage

| Category | Test Performed | Findings |
|----------|---------------|---------|
| A01: Access Control | IDOR test, direct URL bypass | REVIEW-101 |
| A05: Injection | XSS + SQL hint payloads | None |
| A07: Auth Failures | Session management, logout, rate limit | REVIEW-102 |
| A02: Misconfiguration | Error messages, debug info | None |
```

## Output Example

See `pipeline/data/output-examples.md` Example 4 for a complete IDOR finding from dynamic testing.

## Quality Criteria

- [ ] Login confirmation documented before any other testing section
- [ ] Complete surface map present with all discovered URLs, forms, and parameters
- [ ] Authentication and session audit table fully completed (all rows)
- [ ] IDOR test performed on all resource ID types found in the application
- [ ] XSS payload tested in at least one form input per page with input fields
- [ ] Authentication and error message behavior tested
- [ ] All credentials masked as `***` in all output content
- [ ] Finding IDs starting from REVIEW-101 (no collision with static analysis IDs)

## Veto Conditions

Reject and redo if ANY are true:
1. Surface map is absent or contains fewer pages than were visibly navigable during login
2. Any real credential (password, full email address) appears unmasked in the output
