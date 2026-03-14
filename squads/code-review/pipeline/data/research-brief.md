# Code Review Squad — Research Brief

> Source domains: OWASP Top 10:2025, Google Engineering Practices, Microsoft SDL,
> NIST SSDF, Martin Fowler's Refactoring, CVSS v3.1 — Compiled 2026-03-13

---

## Domain 1: Code Review Frameworks

### Named Frameworks & Methodologies

| Framework | Description |
|-----------|-------------|
| **Google Engineering Practices** | Google's canonical code review process. Defines what reviewers look for, CL author responsibilities, review speed, and how to handle pushback. |
| **OWASP Secure Code Review** | Security-focused manual review methodology. Distinguishes Baseline Reviews (full codebase) from Diff-Based Reviews (incremental). |
| **Microsoft SDL** | Security-integrated SDLC framework. Code review is a mandatory phase. Emphasizes threat modeling before review. |
| **NIST SSDF (SP 800-218)** | Four practice groups: Prepare, Protect, Produce, Respond. Code review maps to the "Produce" group. |
| **STRIDE Threat Model** | Threat classification used during review: Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege. |

### Google's Code Review Checklist (Every Review Must Evaluate)

- **Design** — Is the code well-designed and appropriate for the system?
- **Functionality** — Does the code do what the author intended?
- **Complexity** — Could it be simpler? Can another dev easily understand it?
- **Tests** — Are there correct, well-designed automated tests?
- **Naming** — Are variables, classes, and methods named clearly?
- **Comments** — Do comments explain *why*, not *what*?
- **Style** — Does code follow the team's style guide?
- **Documentation** — Is relevant external documentation updated?
- **Security** — Are inputs validated? Are auth/authz checks present?

### Code Review Process (10-Step OWASP/Google Hybrid)

1. **Preparation** — Understand architecture, gather threat models, identify entry points
2. **Architecture Review** — Security anti-patterns at design level, trust boundaries
3. **Entry Point & Input Validation** — Enumerate HTTP endpoints, file uploads, API calls, CLI args
4. **Authentication & Authorization** — Review auth mechanisms, verify authz at every operation
5. **Data Flow Tracing** — Sources → Processing → Sinks; validate encoding at trust boundaries
6. **Business Logic Analysis** — State management, race conditions, workflow bypass opportunities
7. **Cryptographic Review** — Algorithm choices, key management, password hashing, CSPRNG
8. **Error Handling & Logging** — No sensitive data in errors/logs, security events logged
9. **Configuration & Dependency Review** — No hardcoded secrets, security headers, CVEs in deps
10. **Documentation & Report** — Each finding: title, severity, CWE, location, description, impact, reproduction, recommendation

---

## Domain 2: Security Vulnerability Detection — OWASP Top 10:2025

### A01:2025 — Broken Access Control *(Found in 100% of tested apps)*
Access control failures lead to unauthorized disclosure, modification, or destruction of data.

Detection patterns:
```python
# Insecure Direct Object Reference
GET /api/invoices/1234  # No ownership check

# Missing authorization on admin endpoint
@GetMapping("/admin/users")  # No @PreAuthorize
def getAllUsers(): ...

# CORS misconfiguration
Access-Control-Allow-Origin: *
```

### A02:2025 — Security Misconfiguration *(Moved up to #2)*
Incorrect configuration creates exploitable vulnerabilities.

Detection patterns:
```python
DEBUG=True  # Django production settings
spring.boot.devtools.enabled=true

# Missing security headers: HSTS, CSP, X-Frame-Options, X-Content-Type-Options
# Default credentials: admin:admin, root:root
# XXE: DocumentBuilderFactory without setFeature("external-general-entities", false)
```

### A03:2025 — Software Supply Chain Failures *(New entry)*
Risks from third-party libraries and CI/CD pipelines without integrity verification.

Detection patterns:
```
"lodash": "^4.0.0"  # Unpinned version
curl https://unknown.com/install.sh | bash  # Untrusted install script
Log4j 2.14.1  # CVE-2021-44228 (Log4Shell)
```

### A04:2025 — Cryptographic Failures
Insufficient cryptography, weak algorithms, key leakage.

Detection patterns:
```python
hashlib.md5(password)         # BROKEN
hashlib.sha1(password)        # BROKEN
hashlib.sha256(password)      # Weak for passwords — use bcrypt/argon2
token = random.randint(...)    # NOT cryptographically secure; use secrets.token_hex(32)
SECRET_KEY = "abc123secret"   # Hardcoded in source
cipher = AES.new(key, AES.MODE_ECB)  # Patterns visible in ciphertext
user.password = password       # Plaintext storage
```

### A05:2025 — Injection *(Highest CVE count: 62,445)*
Untrusted user input executed by an interpreter.

Detection patterns:
```python
# SQL Injection
query = "SELECT * FROM accounts WHERE email='" + email + "'"  # String concatenation

# OS Command Injection
os.system("nslookup " + user_input)  # shell=True with user input

# XSS
document.getElementById("result").innerHTML = userInput  # No encoding

# SSRF
requests.get(user_provided_url)  # No allowlist

# SSTI
render_template_string(user_input)  # Jinja2 user-controlled template
```

### A06:2025 — Insecure Design
Architectural weaknesses requiring redesign, not just code fixes.

Indicators:
- No rate limiting on login/password reset (brute force by design)
- Business logic trusting client-provided prices or quantities
- Sensitive operations accessible without re-authentication
- Multi-step workflows traversable out-of-order via direct API calls

### A07:2025 — Authentication Failures
Invalid users accepted as legitimate.

Detection patterns:
```python
# No rate limiting on login
@app.route('/login')  # No lockout, no CAPTCHA, no delay

# Weak session token
session_id = str(random.randint(1000, 9999))  # 4-digit, predictable

# Session not invalidated on logout
@app.route('/logout')
def logout():
    return redirect('/')  # session cookie still valid!

# JWT "none" algorithm accepted
header = {"alg": "none", "typ": "JWT"}
```

### A08:2025 — Software or Data Integrity Failures
Insecure deserialization, auto-update without integrity checks.

Detection patterns:
```java
ObjectInputStream in = new ObjectInputStream(req.getInputStream());
Object obj = in.readObject();  // Untrusted deserialization — RCE possible
import pickle; pickle.loads(user_bytes)  # Python — RCE possible
```

### A09:2025 — Security Logging and Alerting Failures
Insufficient logging prevents breach detection.

Indicators:
- Login failures not logged
- Sensitive data in logs (passwords, tokens, PII)
- No alerting on suspicious patterns
- Logs stored locally, not tamper-protected

### A10:2025 — Mishandling of Exceptional Conditions *(New entry)*
Improper error handling leads to information disclosure or bypass.

Detection patterns:
```python
# Swallowed exception — silent failure
try:
    authorize_payment(amount)
except Exception:
    pass  # payment may fail silently

# Fail-open default — dangerous
except:
    authorized = True  # Grants access on error

# Error information disclosure
except DatabaseError as e:
    return jsonify({"error": str(e)})  # Exposes DB schema and stack trace
```

---

## Domain 3: Common Injection Vulnerabilities Reference Table

| Type | Detection Hint | Root Cause |
|------|---------------|------------|
| SQL Injection | `+ user_input +` in SQL | No parameterized queries |
| OS Command Injection | `os.system()`, `subprocess(shell=True)` with user input | Unsanitized shell input |
| XSS Reflected | User input echoed into HTML | No output encoding |
| XSS Stored | User input in DB rendered in HTML | No encoding at render |
| XSS DOM | `innerHTML`, `eval()` with user data | DOM manipulation without sanitization |
| SSTI | `render_template_string(user_input)` | User-controlled templates |
| NoSQL Injection | JSON from user input directly in query | No type validation |
| XXE | XML parser with DTD processing + user XML | External entity expansion |
| SSRF | `requests.get(user_url)` without allowlist | No URL validation |
| Path Traversal | `open('/uploads/' + filename)` | No path normalization |
| Prototype Pollution (JS) | `Object.assign({}, userInput)` | Merging user objects into base |
| Prompt Injection (LLM) | User text in LLM system prompts | Insufficient sandboxing |

---

## Domain 4: Bug Detection Patterns

| Pattern | Indicator |
|---------|-----------|
| Missing null check | `result = getUser(id); result.getName()` without null guard |
| Off-by-one errors | `<= array.length` instead of `< array.length` |
| Race condition | Shared mutable state without synchronization |
| TOCTOU | Check-then-use with state that may change between check and use |
| Integer overflow | Arithmetic on user-supplied numeric inputs without bounds |
| Unhandled exception | `catch(Exception e) {}` empty catch blocks |
| Resource leak | File/DB/network connections without guaranteed close |
| Incorrect comparison | `==` for object equality in Java instead of `.equals()` |
| Trusting client-side data | Frontend-only validation, hidden form fields for authorization |
| Dead code | Unreachable branches after `return`, `throw`, or always-true conditions |
| Mutable default argument | Python: `def foo(data=[])` |
