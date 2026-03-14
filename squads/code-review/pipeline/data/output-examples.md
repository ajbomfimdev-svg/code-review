# Code Review — Output Examples

> Complete reference examples for Carlos Crítico, Bruno Browser, and Renata Relatório.
> Use as quality references, not rigid templates.

---

## Example 1: Static Analysis Finding (Critical — Cryptographic Failure)

```markdown
### REVIEW-001 — MD5 Used for Password Hashing

**Severity:** Critical
**CWE:** CWE-916 — Use of Password Hash With Insufficient Computational Effort
**OWASP:** A04:2025 — Cryptographic Failures
**Source:** [Static]
**Location:** `src/utils/auth.py` → `hash_password()` (line 23)

**Description:**
Passwords are hashed using MD5 without a salt. MD5 is a cryptographically broken
algorithm with no work factor, making hashes recoverable via rainbow table lookups
in seconds. This is a Critical finding because database compromise leads directly
to full plaintext password recovery for all users.

**Vulnerable Code:**
```python
import hashlib
def hash_password(password):
    return hashlib.md5(password.encode()).hexdigest()  # Line 23
```

**Impact:**
If the database is exfiltrated via SQL injection, insider threat, or backup
exposure, all user passwords are recoverable within minutes using publicly
available rainbow tables (e.g., crackstation.net). Credential stuffing attacks
on other services become trivially executable.

**Recommendation:**
Replace with bcrypt (minimum cost factor 12) or Argon2id:

```python
import bcrypt

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())
```

**References:**
- https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/
- https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- CWE-916: https://cwe.mitre.org/data/definitions/916.html

**Status:** Open
```

---

## Example 2: Static Analysis Finding (High — SQL Injection)

```markdown
### REVIEW-002 — SQL Injection in User Search Endpoint

**Severity:** High
**CWE:** CWE-89 — Improper Neutralization of Special Elements in an SQL Command
**OWASP:** A05:2025 — Injection
**Source:** [Static]
**Location:** `src/db/queries.py` → `search_users()` (line 47)

**Description:**
The `search_users()` function constructs an SQL query by directly concatenating
user-supplied input into the query string without parameterization or sanitization.

**Vulnerable Code:**
```python
def search_users(search_term):
    query = f"SELECT * FROM users WHERE name LIKE '%{search_term}%'"
    cursor.execute(query)
```

**Impact:**
An attacker can send crafted input (e.g., `' UNION SELECT username,password FROM users--`)
to extract all user records including password hashes and PII. Depending on database
permission configuration, command execution may also be achievable.

**Recommendation:**
Use parameterized queries (prepared statements):

```python
def search_users(search_term: str):
    query = "SELECT * FROM users WHERE name LIKE ?"
    cursor.execute(query, (f"%{search_term}%",))
    return cursor.fetchall()
```

**References:**
- https://owasp.org/Top10/2025/A05_2025-Injection/
- https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html

**Status:** Open
```

---

## Example 3: Static Analysis Finding (Medium — Code Smell)

```markdown
### REVIEW-007 — God Class: UserManager Has 18 Responsibilities

**Severity:** Medium
**CWE:** N/A (Code Quality)
**OWASP:** N/A
**Source:** [Static]
**Location:** `src/core/user_manager.py` → `UserManager` class (lines 1–580)

**Description:**
`UserManager` handles authentication, authorization, user CRUD, email notification,
password reset, audit logging, session management, and profile photo processing —
18 distinct responsibilities in 580 LOC. This violates the Single Responsibility
Principle and creates a bottleneck for every developer working on user-related features.

**Metrics:**
- LOC: 580 (threshold: 300 soft, 500 hard)
- Methods: 31 (threshold: 20)
- Cyclomatic complexity (avgerage): 14 per method (threshold: 10)

**Impact:**
Changes to authentication logic risk breaking email notifications. Testing requires
mocking 18 different concerns. New developers cannot onboard to any user feature
without understanding the entire 580-line class. Technical debt compounds with
every feature added here.

**Recommendation:**
Decompose into focused classes following SRP:
- `AuthenticationService` — login, logout, session management
- `UserRepository` — CRUD operations
- `PasswordService` — hashing, reset flows
- `NotificationService` — email sending
- `ProfileService` — photo processing, profile updates

Each class should be < 200 lines with a single clear purpose.

**Status:** Open
```

---

## Example 4: Dynamic Testing Finding (High — IDOR)

```markdown
### REVIEW-101 — Insecure Direct Object Reference in Invoice Endpoint

**Severity:** High
**CWE:** CWE-639 — Authorization Bypass Through User-Controlled Key
**OWASP:** A01:2025 — Broken Access Control
**Source:** [Dynamic]
**Location:** `GET /api/invoices/:id`

**Description:**
Modifying the `:id` URL parameter to another user's invoice ID returns that invoice's
full data (client name, line items, amounts, bank details) without an ownership check.

**Reproduction Steps:**
1. Log in as User A (t***@example.com)
2. Navigate to `GET /api/invoices/1042` — observe User A's invoice data
3. Change URL to `GET /api/invoices/1043` (another user's invoice)
4. **Observed:** Full invoice data returned (200 OK) — name, items, amounts confirmed as belonging to a different account

**Expected:** 403 Forbidden or redirect to dashboard
**Actual:** Full invoice record returned without authorization check

**Impact:**
Any authenticated user can enumerate and access all invoices in the system by
iterating sequential IDs. For a billing/finance application, this exposes client
financial data and violates data privacy regulations (LGPD, GDPR).

**Recommendation:**
Add server-side ownership verification before returning any resource:

```python
invoice = Invoice.query.get(invoice_id)
if not invoice or invoice.owner_id != current_user.id:
    return jsonify({"error": "Not found"}), 404  # Return 404, not 403 (to avoid enumeration)
```

**Status:** Open
```

---

## Example 5: Complete Executive Summary

```markdown
## Executive Summary

This report presents the findings from a comprehensive code review and security audit
conducted on the **Acme CRM** application on 2026-03-13. The review covered both static
analysis of the Python/Django source code (1,847 lines across 14 files) and dynamic
browser-based testing of the live staging environment.

**Overall Risk Posture: 🔴 HIGH**

| Severity | Count |
|----------|-------|
| Critical | 2 |
| High | 4 |
| Medium | 6 |
| Low | 3 |
| Informational | 2 |
| **Total** | **17** |

**Most Critical Issues:**

1. **Passwords stored with MD5 (no salt)** — If the database is ever exposed, all user
   passwords would be immediately recoverable. This puts every user account at risk of
   credential theft and reuse attacks on other services.

2. **Any logged-in user can access any other user's data** — The contacts, invoices, and
   reports sections do not verify ownership before returning data. An attacker with any
   valid account can download the entire customer database.

3. **No protection against automated login attacks** — There is no rate limiting or account
   lockout on the login page. An attacker can attempt millions of password guesses without
   any obstacle.

**What's Working Well:**
- All database connections use TLS encryption
- Input forms include CSRF protection tokens
- The application uses Django's built-in XSS auto-escaping in templates

**Recommended Immediate Actions:**
1. Migrate password storage to bcrypt — can be done without invalidating existing sessions
2. Add ownership checks to all `/api/:id` endpoints — 1-2 day effort across the codebase
3. Enable Django's `django-ratelimit` on the login view — 1-hour implementation

We recommend resolving all Critical and High findings before the next production deployment.
```
