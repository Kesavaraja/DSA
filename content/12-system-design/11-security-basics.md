# Security Basics for System Design Interviews

> **One-line summary:** Enough security fluency to answer "how do we secure this?" in any design question. Cover authN vs authZ, OAuth/OIDC, JWTs, TLS, encryption at rest, secrets management, and the OWASP top 10 threats.

## AuthN vs AuthZ (the constant conflation)

- **Authentication (authN)** — *who are you?* Verify identity.
- **Authorization (authZ)** — *what can you do?* Verify permission.

You need both. AuthN comes first (via password, token, SSO). AuthZ evaluates each request (via roles, scopes, policies).

## Passwords — don't store them

- **Never** store plaintext passwords.
- Hash with a slow, salted algorithm: **bcrypt**, **scrypt**, **Argon2** (the current best). Never MD5, SHA-1, SHA-256 — too fast.
- Salt is per-user, random, stored alongside the hash.
- Argon2id with memory=64MB, iterations=3, parallelism=4 is a reasonable 2025 default.

**On login:** hash the submitted password with the stored salt; compare to stored hash.

**Password requirements:** NIST 2017 guidance — no forced periodic rotation, no arbitrary complexity rules, check against breach corpora (haveibeenpwned's k-anonymity API).

## OAuth 2.0 + OIDC (the standards)

**OAuth 2.0** — authorization framework. Lets User grant App access to Resource without giving password.

**OIDC (OpenID Connect)** — authentication layer built on OAuth. Provides ID tokens for "sign in with Google/Facebook/Apple".

**Grant types (the ones you'll be asked about):**

- **Authorization Code + PKCE** — standard for web + mobile apps. User redirects to auth server, gets a code, app exchanges code for tokens. PKCE prevents interception.
- **Client Credentials** — service-to-service; no user involved.
- **Refresh Token** — long-lived; exchange for new access tokens without user interaction.
- **Password grant** — DEPRECATED. Don't use.
- **Implicit** — DEPRECATED. Don't use.

**Tokens involved:**
- **Access Token** — short-lived (~15 min). Sent with each API request.
- **Refresh Token** — long-lived (~30 days). Kept server-side or in secure HttpOnly cookie.
- **ID Token** — JWT with user identity claims. From OIDC.

## JWT (JSON Web Tokens)

Self-contained token: header + payload + signature, base64-URL encoded, joined with dots.

- **Pros:** stateless — server doesn't need session storage. Payload includes user ID, roles, expiration.
- **Cons:** revocation is hard. You can't invalidate a JWT before its expiration without a server-side denylist (which defeats statelessness).

**JWT best practices:**
- Short expiration (5-15 min). Use refresh tokens for continuity.
- Sign with HS256 (shared secret) or RS256 (public/private key). Never use `none`.
- Store in HttpOnly + Secure + SameSite cookies (not localStorage — XSS risk).
- Validate every field: signature, expiration, issuer, audience.

## TLS / HTTPS

**Always use TLS 1.2+** for any HTTP traffic. TLS 1.3 preferred (faster handshake, more secure).

- Terminate TLS at your LB / CDN — offloads CPU from app servers.
- Inside your VPC: still consider mutual TLS (mTLS) for service-to-service traffic. Service mesh (Istio, Linkerd) makes this cheap.
- Certificates: Let's Encrypt for free automated certs. AWS ACM for AWS-hosted. Rotate before expiration.
- **HSTS** header — forces browsers to only use HTTPS.

## Encryption at rest

- Disk-level: DBs and storage systems usually support transparent encryption (AWS RDS, GCP Cloud SQL, S3 SSE).
- Field-level: encrypt sensitive fields (SSN, medical records) with a separate key. Store keys in KMS.
- **KMS** (AWS KMS, GCP KMS, HashiCorp Vault): manage keys centrally. Rotate keys periodically. Enforce audit logs.

**Envelope encryption:** encrypt data with a data key; encrypt the data key with a master key. Only the encrypted data key sits alongside the data.

## Secrets management

- **Never** put secrets in code or Git.
- **Environment variables** for local dev. Injected via K8s Secrets or Docker secrets in prod.
- **Secret managers**: HashiCorp Vault, AWS Secrets Manager, GCP Secret Manager, Azure Key Vault. Fetch at startup, refresh on schedule.
- **Rotate**: every N days for API keys, on any compromise. Automate rotation.

## OWASP Top 10 (2021) — the classics interviewers ask

1. **Broken Access Control** — user can access others' data. Fix: enforce authZ on every endpoint, never trust client-supplied IDs, use RBAC or ABAC.
2. **Cryptographic Failures** — plaintext passwords, weak hashing, HTTP instead of HTTPS. Fix: use current standards (Argon2, TLS 1.3).
3. **Injection** — SQL injection, command injection, LDAP injection. Fix: parameterized queries always, never string-concatenate user input.
4. **Insecure Design** — architecture missing threat modeling. Fix: threat model before building.
5. **Security Misconfiguration** — default passwords, exposed admin panels, verbose error messages. Fix: harden defaults, review configs, hide stack traces.
6. **Vulnerable Components** — outdated libraries with known CVEs. Fix: automated scans (Dependabot, Snyk), regular upgrades.
7. **Identification and Authentication Failures** — weak passwords, session fixation, JWT misuse. Fix: OAuth, MFA, proper token handling.
8. **Software and Data Integrity Failures** — unsigned updates, insecure CI/CD, compromised dependencies. Fix: signed releases, SBOM.
9. **Security Logging and Monitoring Failures** — no logs, so breaches go undetected. Fix: log auth events, anomaly detection.
10. **Server-Side Request Forgery (SSRF)** — server fetches attacker-controlled URLs. Fix: allowlist, block private IP ranges.

## Rate limiting + abuse prevention

Beyond throughput protection, rate limits guard against:
- Brute-force password attempts (limit login attempts per IP/account).
- Enumeration (`/users/1`, `/users/2`, ...).
- Scraping.

Bots need bot-detection: Cloudflare Bot Management, Google reCAPTCHA, behavioral fingerprinting.

## CSRF, XSS, and cookies

**XSS (Cross-Site Scripting)** — attacker injects JS into your page.
- Fix: escape output. Use frameworks that escape by default (React, Vue). CSP (Content Security Policy) header. HttpOnly cookies so JS can't read tokens.

**CSRF (Cross-Site Request Forgery)** — attacker's site tricks logged-in user's browser into making a request to yours.
- Fix: SameSite=Strict cookies, CSRF tokens, verify Origin/Referer.

**Cookies:**
- `HttpOnly` — JS can't access. Prevents XSS token theft.
- `Secure` — only over HTTPS.
- `SameSite=Strict` or `Lax` — CSRF protection.
- Short-lived where possible.

## Authentication factors + MFA

- **Something you know** — password.
- **Something you have** — TOTP (Google Authenticator, Authy), YubiKey, SMS code (weakest).
- **Something you are** — biometrics.

**MFA = 2 or more factors.** Massively reduces account takeover; must-have for admin accounts.

WebAuthn / FIDO2: phishing-resistant hardware-backed MFA. Passkeys are the modern user-friendly evolution.

## Zero Trust architecture

Old model: "castle and moat" — trust everything inside the network, distrust outside.
Zero Trust: **trust nothing by default**. Every request is authenticated + authorized regardless of source.

- Service-to-service: mTLS + SPIFFE identity.
- User-to-service: OAuth + short-lived tokens.
- Network segmentation as defense in depth, but not the primary control.

## Interview questions to prep

**Q: "How would you handle user auth in a new API?"**
> "OAuth 2.0 with Authorization Code + PKCE for interactive clients, Client Credentials for machine-to-machine. Short-lived JWTs as access tokens (~15 min), refresh tokens in HttpOnly cookies. Validate signature, expiry, audience on every request."

**Q: "How do you protect passwords in your database?"**
> "Argon2id with per-user salt. Never plaintext, never fast hashes like SHA-256. On login, hash the submitted password and compare in constant time."

**Q: "How do you prevent SQL injection?"**
> "Parameterized queries always. ORMs (Prisma, SQLAlchemy) do this by default. Never string-concatenate user input into SQL. WAF as defense in depth."

**Q: "How do you rotate a leaked secret?"**
> "Generate new secret in KMS/Vault, deploy to services using it, revoke old secret. Automated rotation on a schedule, forced rotation on any compromise, audit log of all access."

## Cheat sheet

- **AuthN = who; AuthZ = what can they do.** Both required.
- **Passwords: Argon2id + salt.** Never store plaintext or use fast hashes.
- **OAuth 2.0 + OIDC** with Authorization Code + PKCE = the standard.
- **JWT: short-lived access token + refresh token in HttpOnly cookie.** Revocation is the hard problem.
- **TLS 1.3 everywhere.** mTLS internally with service mesh.
- **Encryption at rest** via KMS + envelope encryption for sensitive fields.
- **Secrets: Vault, AWS Secrets Manager, K8s Secrets — never in Git.**
- **OWASP Top 10** — memorize the categories, especially broken access control (#1) and injection (#3).
- **Cookies: HttpOnly + Secure + SameSite.**
- **MFA everywhere. Passkeys/WebAuthn where possible.**
- **Zero Trust: authenticate + authorize every request, regardless of source.**
