# RoleCraft — Essentials (read this first)

## 1. One-line summary
Paste a CV + job description → get a match score, matched/missing skills and 3 tips. Next.js + TypeScript + Neon Postgres + Gemini, on Vercel. Free tier only, very lightweight.

## 2. Locked decisions
| Topic | Decision |
|---|---|
| Name / logo | RoleCraft, teal document + pen nib (`brand/`) |
| Pages | `/`, `/signup`, `/login`, `/dashboard`, `/history`, `/history/[id]`, `/r/[token]`, `/account`, `/privacy` |
| SEO | Keywords on `/` only (no blog/guide pages) + OG image |
| Limit | 2 analyses/user/day, reset 00:00 Asia/Colombo; global daily cap |
| Pricing | Modal only; buttons show "Payments coming soon"; "Demo project" note |
| Data stored | Users, results, job title. **Not** the raw CV or job description |
| Retention | Analyses 12 months; usage rows 7 days |
| Auth | bcryptjs (cost 12) + jose JWT in httpOnly cookie, 7 days, `token_version` |
| Share | HMAC-signed `/r/{id}.{sig}`, revocable |
| Reads vs writes | Pages read via services; API routes are writes only |
| Motion | Decorative motion and 3D on `/` only; 2D fallback on mobile, low-power devices and reduced-motion |
| No | Payments, uploads, emails, password reset, admin, dark mode |

## 3. Environment variables
```
DATABASE_URL=        # Neon (sslmode=require)
JWT_SECRET=          # openssl rand -base64 32
HMAC_SECRET=         # openssl rand -base64 32 (different)
GEMINI_API_KEY=
GEMINI_MODEL=        # current free-tier Flash model from Google AI Studio
APP_URL=             # https://rolecraft.vercel.app
GLOBAL_DAILY_CAP=200
AI_PROVIDER=gemini   # mock in tests only
```
| Environment | Database |
|---|---|
| Local | Neon `dev` branch |
| CI | Neon `test` branch + `AI_PROVIDER=mock` + dummy secrets |
| Vercel Preview | Neon `dev` branch |
| Vercel Production | Neon `main` branch |

## 4. Commands
`npm run dev` · `lint` · `typecheck` · `test` · `build` · `test:e2e` · `db:generate` · `db:migrate` · `seed`

## 5. Agent review: what we fixed
A separate review agent checked these docs before any code was written. Fixed:

**Would have broken**
- CSP nonce can't live in `next.config.ts` and would make `/` dynamic → static CSP with `'unsafe-inline'`.
- 64 KB body cap rejected valid Sinhala/Tamil input → 128 KB, measured while reading the stream.
- Gemini retry could exceed the function timeout → `maxDuration = 60`, one 45s deadline shared by call + retry, JSON mode.
- Preview deployments could hit the prod database → Preview uses the Neon `dev` branch; Origin allow-list includes preview URLs.
- Releasing a usage slot after midnight hit the wrong day → release by the returned `day`.
- Landing page reading the session cookie would make it dynamic → CTA always links to `/dashboard`.
- `robots.txt` blocking `/r/` hid its `noindex` → `X-Robots-Tag` instead.
- `success` text on a mint chip failed contrast (3.98) → white chip with mint border; warning colour darkened.
- Playwright can't use the Vitest mock → `AI_PROVIDER=mock`, refused in production.
- Smaller fixes: no HSTS `preload`, `Secure` cookie only in prod, length check before `timingSafeEqual`, 72-**byte** password cap, IP from `x-forwarded-for`, CI dummy env.

**Cut to stay lightweight**
- All GET API routes (pages read through services).
- Per-IP login limit (per-email limit is enough).
- drei unless a helper is actually used.

**Added (was missing)**
- `/privacy` page (Gemini free-tier data use), "no password recovery" note.
- `not-found`, `error`, `global-error` pages; empty states for history and the used-up dashboard.
- Global daily cap; Gemini quota errors map to `AI_UNAVAILABLE`.
- Rate limit on password re-entry (change password, delete account).
- CI runs `next build` + Playwright.
- OG image + social metadata.
- Data retention rules, seed script, unique test emails.

## 6. Known trade-offs (accepted)
- Signup reveals whether an email is registered (`EMAIL_TAKEN`); limited by 5 signups/hour/IP.
- Someone can lock a known email out of login for 15 minutes.
- A function killed by the timeout doesn't release its usage slot.
- No password reset.

## 7. Verify when setting up (versions change)
- Next.js version: is the middleware file `middleware.ts` or `proxy.ts`?
- Vercel Hobby maximum function duration.
- Current free Gemini model name and the `@google/genai` options for JSON mode and thinking budget.
- Neon serverless driver: `db.batch` support / transactions.
- Whether the `webapp-testing` skill is installed.
