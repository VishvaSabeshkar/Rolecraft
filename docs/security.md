# RoleCraft — Security

## 1. Principles
- Least data: store only what the feature needs.
- Never trust the client: every check happens on the server.
- Secrets live only in environment variables.
- Fail closed: if a check can't run, deny.

## 2. Secrets
| Variable | Purpose | Rule |
|---|---|---|
| `DATABASE_URL` | Neon connection (with `sslmode=require`) | Server only |
| `JWT_SECRET` | Signs sessions | ≥ 32 random bytes |
| `HMAC_SECRET` | Signs share links | ≥ 32 random bytes, different from `JWT_SECRET` |
| `GEMINI_API_KEY` | AI calls | Server only |
| `GEMINI_MODEL` | Model name | Not secret |
| `APP_URL` | Allowed origin, e.g. `https://rolecraft.vercel.app` | Not secret |
| `GLOBAL_DAILY_CAP` | Max analyses per day across all users | Not secret |
| `AI_PROVIDER` | `gemini` (default) or `mock` (tests only) | Not secret |

- Generate secrets with `openssl rand -base64 32`.
- Never prefix secrets with `NEXT_PUBLIC_`.
- Files that read secrets start with `import "server-only"`.
- `.env*` is in `.gitignore`. Commit only `.env.example` (no values).
- Validate all env vars at startup with Zod; crash if missing. CI gets dummy values so `next build` runs.
- Vercel **Preview** env vars point at the Neon `dev` branch, never production.
- `AI_PROVIDER=mock` (for e2e tests) is refused when `VERCEL_ENV=production`.

## 3. Passwords (hashing)
- `bcryptjs`, cost factor **12**.
- Minimum length 10 characters, maximum 72 **bytes** (bcrypt limit), measured with `TextEncoder`. Reject longer.
- Never log passwords or hashes.
- Login compares against a dummy hash when the email doesn't exist, so response time doesn't reveal which emails are registered.
- **Known trade-off:** signup returns `EMAIL_TAKEN`, which reveals that an email is registered. Accepted for a demo; limited by the signup rate limit.
- **No password reset** (no email service). The signup page says so.

## 4. Sessions (JWT)
- `jose`, HS256, claims: `sub` (user id), `ver` (token_version), `iat`, `exp` (7 days).
- Cookie `rc_session`: `HttpOnly`, `Secure` (production only; Safari drops Secure cookies on `http://localhost`), `SameSite=Lax`, `Path=/`, `Max-Age` 7 days.
- Never put the JWT in localStorage or in a response body.
- Server check on every private request: valid signature + not expired + `ver` equals the user's current `token_version`.
- Change password → increment `token_version` (all other sessions die).

## 5. CSRF
- `SameSite=Lax` cookie, plus:
- Every `POST`/`PATCH`/`DELETE` API route checks the `Origin` header is in the allow-list. Mismatch → 403.
  - Production: `APP_URL`.
  - Preview (`VERCEL_ENV=preview`): also `https://${VERCEL_URL}` and `https://${VERCEL_BRANCH_URL}`.
  - Local: `http://localhost:3000`.
- No state changes on `GET`.

## 6. Share links (HMAC)
- Token: `{shareId}.{base64url(HMAC-SHA256(HMAC_SECRET, "share:v1:" + shareId))}`.
- Verify with `crypto.timingSafeEqual`, after checking both buffers have the same length (it throws otherwise).
- Bad signature, unknown id or revoked → same 404 page.
- Shared page shows report content only: no name, email or user id.
- `/r/*` sends `X-Robots-Tag: noindex` and is **not** blocked in `robots.txt` (a blocked page can't be crawled, so the noindex would never be seen).

## 7. Rate limiting and abuse
| Target | Limit | Storage |
|---|---|---|
| Login failures | 5 per 15 min per email | `login_attempts` (kind = login) |
| Signup | 5 per hour per IP | `login_attempts` (kind = signup) |
| Password re-entry (change password, delete account) | 5 per 15 min per user | `login_attempts` (kind = reauth) |
| Analyze | 2 per user per day (Asia/Colombo) | `usage_daily`, atomic increment |
| Analyze (all users) | Global daily cap (env `GLOBAL_DAILY_CAP`, default 200) to protect the shared Gemini free quota | `usage_global` |

- Client IP: first value of `x-forwarded-for` (set by Vercel), fallback `x-real-ip`.
- IPs are stored hashed: `HMAC-SHA256(HMAC_SECRET, "ip:" + ip)`.
- Old `login_attempts` rows (> 24h) are deleted on write.
- Known trade-off: anyone can lock a known email out for 15 minutes. Accepted for a demo.
- Gemini `429`/quota errors → `AI_UNAVAILABLE` (doesn't count against the user).

## 8. Input validation
- Zod schema on every API body and route param.
- Size limits: CV 15,000 chars, job description 8,000, job title 120, name 80, email 254.
- Reject request bodies over **128 KB**, measured while reading the body stream (don't trust `Content-Length`; Sinhala/Tamil text is 3 bytes per character).

## 9. AI safety (prompt injection)
- CV and job text are **untrusted data**. The prompt wraps them in clear delimiters and tells the model to treat them as data only.
- Ask Gemini for JSON and validate it with Zod (`score` 0–100 integer, max 30 skills per list, 3 tips, each ≤ 300 chars).
- Invalid AI output → one retry → else `AI_UNAVAILABLE`.
- Render AI text as plain text only. Never `dangerouslySetInnerHTML`.
- Free-tier Gemini data may be used by Google to improve its products → a `/privacy` page says so, linked from signup and next to the Analyze button, plus the "don't paste personal details" note.
- We do **not** store the raw CV or job description, only the job title and the result.

## 9b. Data retention
- Analyses (and their share links) older than 12 months are deleted.
- `usage_daily` rows older than 7 days are deleted.
- Cleanup runs on write (no cron needed); a Vercel cron can be added later.

## 10. Transport and headers (TLS)
- HTTPS is automatic on Vercel. DB connection uses TLS (`sslmode=require`).
- Headers (static, set in `next.config.ts`; no nonce, so `/` stays statically rendered):
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains` (no `preload`: a `*.vercel.app` subdomain can't be preloaded)
  - `Content-Security-Policy`: `default-src 'self'`; `script-src 'self' 'unsafe-inline'` (+ `'unsafe-eval'` in dev only); `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob:`; `font-src 'self'`; `connect-src 'self'`; `worker-src 'self' blob:`; `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`. A Playwright test fails on any CSP violation (checks the 3D canvas still renders).
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `poweredByHeader: false`.

## 11. Authorization
- Every analysis/share query filters by `user_id = session user`.
- Not found and not yours both return **404** (don't reveal existence).

## 12. Errors and logging
- Users see short, generic messages. No stack traces or raw errors.
- Server logs: error code + route + request id. Never log CV text, passwords, tokens or cookies.

## 13. Dependencies
- Keep dependencies minimal. Turn on GitHub Dependabot alerts.
- Run `npm audit` in CI; fail on high/critical.
