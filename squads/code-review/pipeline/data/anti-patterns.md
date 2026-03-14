# Code Review — Anti-Patterns Reference

> For Carlos Crítico (detection) and Vera Veredito (report review).
> Sources: Martin Fowler's Refactoring, OWASP Secure Coding Practices, Clean Code (Martin)

---

## Part 1: Code Smell Taxonomy (Fowler)

### Category 1: Bloaters
Code elements that have grown too large.

| Smell | Description | Detection Threshold |
|-------|-------------|---------------------|
| **Long Method** | Method contains too many lines. Hard to understand, test, and maintain. | > 20 lines (soft), > 50 lines (hard) |
| **Large Class / God Class** | Class with too many fields, methods, and responsibilities. | > 200 LOC (soft), > 500 LOC (hard); > 20 methods; > 10 fields |
| **Primitive Obsession** | Using primitives (int, String) for domain concepts instead of value objects. | Clusters of related primitives (amount + currency + type) always grouped |
| **Long Parameter List** | Method takes more than 3–4 parameters. | > 4 parameters |
| **Data Clumps** | Same 3+ fields/parameters always appear together — should be their own class. | 3+ fields consistently grouped across methods |

### Category 2: Object-Orientation Abusers
Incorrect use of OOP principles.

| Smell | Description |
|-------|-------------|
| **Switch Statements** | Complex `switch`/`if-else` chains testing type — should use polymorphism. |
| **Temporary Field** | Object fields only set in specific circumstances; `null` otherwise. |
| **Refused Bequest** | Subclass inherits parent methods it doesn't use. Wrong inheritance hierarchy. |
| **Alternative Classes with Different Interfaces** | Two classes do the same thing with different method names. Should be unified. |

### Category 3: Change Preventers
Making a change requires changes in many places.

| Smell | Description |
|-------|-------------|
| **Divergent Change** | One class is changed for multiple different reasons (violates SRP). |
| **Shotgun Surgery** | One change requires many small edits across multiple classes. |
| **Parallel Inheritance Hierarchies** | Creating a subclass in one hierarchy forces creating one in another. |

### Category 4: Dispensables
Pointless code that should not exist.

| Smell | Description |
|-------|-------------|
| **Comments** | Comments explaining *what* (should be readable). Comments explaining *why* are acceptable. |
| **Duplicate Code** | Same or highly similar code in multiple places. DRY violation. |
| **Dead Code** | Unreachable code, unused variables, never-read parameters, commented-out code. |
| **Lazy Class** | Class that doesn't do enough to justify its existence. |
| **Speculative Generality** | Code for hypothetical future needs: unused abstract base classes, extra parameters. |
| **Data Class** | Class with only fields and getters/setters — no behavior. |

### Category 5: Couplers
Excessive coupling between classes.

| Smell | Description |
|-------|-------------|
| **Feature Envy** | Method uses data/methods of another class more than its own. |
| **Inappropriate Intimacy** | Two classes access each other's private fields directly. |
| **Message Chains** | `a.getB().getC().getD().doSomething()` — Law of Demeter violation. |
| **Middle Man** | Class that only delegates — over-indirection. |

---

## Part 2: Security Anti-Patterns

### Never Use These Patterns

| Anti-Pattern | Why It's Dangerous | Correct Pattern |
|-------------|-------------------|-----------------|
| `hashlib.md5(password)` | Broken — rainbow tables crack in seconds | `bcrypt.hashpw(password, gensalt(12))` |
| `hashlib.sha1(password)` | Broken for passwords | `argon2.PasswordHasher().hash(password)` |
| `hashlib.sha256(password)` without salt | No work factor — GPUs crack billions/sec | `bcrypt` or `argon2id` |
| `random.randint()` for tokens | Predictable PRNG — not cryptographically secure | `secrets.token_hex(32)` |
| `Math.random()` for tokens (JS) | Same — predictable | `crypto.randomBytes(32)` |
| `AES.MODE_ECB` | Patterns visible in ciphertext | `AES.MODE_GCM` with authenticated encryption |
| `SECRET_KEY = "value"` in source | Secrets in version control | Environment variables + secrets manager |
| `os.system(user_input)` | OS command injection | `subprocess.run(["cmd", arg], shell=False)` |
| `query = "SELECT * FROM ... " + user_input` | SQL injection | Parameterized queries |
| `innerHTML = userInput` | XSS injection | `textContent = userInput` or DOMPurify |
| `requests.get(user_provided_url)` | SSRF | Allowlist validation + block internal IPs |
| `pickle.loads(user_data)` | RCE via deserialization | Use JSON with schema validation |
| `verify=False` in requests | Certificate validation disabled | Never disable; fix cert issues properly |
| `DEBUG=True` in production | Stack traces and config exposed | Environment-specific settings files |
| `except Exception: pass` | Silent failure — hides bugs and security events | Log exception, re-raise or handle specifically |
| `except: authorized = True` | Fail-open on error — grants access on crash | Default deny: `except: authorized = False` |
| `return jsonify({"error": str(e)})` | Exposes stack trace and DB schema | Return generic message, log internally |

---

## Part 3: SOLID Violation Indicators

| Principle | Violation Indicator |
|-----------|---------------------|
| **SRP** (Single Responsibility) | Class handles DB access + business logic + rendering |
| **OCP** (Open/Closed) | Adding a new type requires modifying switch/if-else chains throughout the code |
| **LSP** (Liskov Substitution) | Subclass overrides method to throw `NotImplementedException` |
| **ISP** (Interface Segregation) | Fat interfaces with 20 methods, classes only implement 3 |
| **DIP** (Dependency Inversion) | Business logic creates `new MySQLDatabase()` directly |

---

## Part 4: Never Do in Reports

| Anti-Pattern | Why It's Harmful |
|-------------|-----------------|
| Finding without exact location | Unactionable — developer cannot find the issue |
| Severity without impact statement | "Critical" without explanation creates noise |
| "Fix the authentication" | Vague — not an actionable recommendation |
| Speculating about vulnerabilities | Only report confirmed findings; note unverified separately |
| Including real credentials in output | PII/secret exposure — always mask with `***` |
| Missing scope section | Reader cannot assess coverage gaps or what was missed |
| "The code is bad" | Non-specific — always cite the exact issue with evidence |
| Burying the verdict | Verdict must come first in review reports |
