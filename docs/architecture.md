# RoleCraft — Architecture

## 1. Overview
**Layered modular monolith**: one Next.js app (frontend + backend), deployed **serverless** on Vercel.

```
Browser ──HTTPS──▶ Vercel (Next.js)
                    ├─ Pages (React Server + Client Components)
                    ├─ Middleware (session check for private routes)
                    └─ API routes (Node.js runtime)
                          ├─▶ Neon Postgres (via Drizzle)
                          └─▶ Google Gemini API
```

## 2. Stack
| Area | Choice |
|---|---|
| Framework | Next.js (App Router), React, TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Motion / 3D | Motion; three.js + @react-three/fiber (landing only); add @react-three/drei only if a helper is actually used |
| Database | PostgreSQL on Neon, `@neondatabase/serverless` driver |
| ORM / migrations | Drizzle ORM + drizzle-kit |
| Auth | bcryptjs (passwords), jose (JWT HS256), httpOnly cookie |
| Signing | Node `crypto` HMAC-SHA256 (share links) |
| Validation | Zod |
| AI | Google Gemini API (`@google/genai`), model set by env |
| Tests | Vitest, Playwright |
| CI | GitHub Actions |
| Hosting | Vercel Hobby |

Pin exact versions in `package.json` when the project is created.

## 3. Layers
| Layer | Folder | Rule |
|---|---|---|
| Presentation | `app/(public)`, `app/(app)`, `components/` | No DB or secret access in client components |
| API | `app/api/**/route.ts` | Parse + validate input, check auth, call a service, map errors |
| Service | `lib/services/` | Business logic; no `Request`/`Response` objects |
| Data | `lib/db/` | Drizzle schema + queries only |
| Shared | `lib/auth`, `lib/security`, `lib/validation`, `lib/ai` | Small, pure, unit-tested |

## 4. Folder structure
```
app/
  (public)/page.tsx            landing
  (public)/login, signup
  (app)/dashboard, history, history/[id], account
  r/[token]/page.tsx           shared report (server-rendered)
  privacy/page.tsx             privacy notice (static)
  api/...                      see api-guide.md (writes only)
  layout.tsx, globals.css, sitemap.ts, robots.ts, opengraph-image.png
  not-found.tsx, error.tsx, global-error.tsx
components/
  landing/  (Scene3D.tsx loaded with next/dynamic, ssr: false)
  ui/       (Button, Input, Card, Modal, Toast, ScoreRing, SkillChip)
lib/
  db/       schema.ts, client.ts, queries/*
  services/ auth.ts, analysis.ts, share.ts, usage.ts
  auth/     password.ts, session.ts (jose)
  security/ hmac.ts, rate-limit.ts, origin.ts
  ai/       gemini.ts, mock.ts, prompt.ts, result-schema.ts
  validation/ *.ts (Zod)
middleware.ts
drizzle/    migrations
scripts/    seed.ts
tests/      unit/, integration/, e2e/
brand/      logo files
docs/       these documents
```

## 5. Key flows
**Login**: form → `POST /api/auth/login` → rate-limit check → find user → bcrypt compare → sign JWT → set cookie → redirect.

**Analyze**: form → `POST /api/analyze` → Origin check → session check → body size + Zod validate → reserve user + global daily slots (atomic) → Gemini call (overall deadline 45s, one retry inside it) → Zod-validate AI JSON → save analysis → return result. If Gemini fails → release the slots for the returned `day` → return `AI_UNAVAILABLE`.

**Reads**: pages are Server Components that call `lib/services/*` directly. No GET API routes.

**Share**: `POST /api/analyses/:id/share` → owner check → create row → token = `shareId.hmac(shareId)` → `/r/{token}`. Viewing `/r/[token]` → verify HMAC (timing-safe) → load share (not revoked) → render.

## 6. Runtime notes
- API routes and pages that touch the DB run on the **Node.js runtime** (bcryptjs, crypto).
- Middleware (`middleware.ts`; in Next.js 16+ the file is named `proxy.ts`, so match whichever version is pinned) only verifies the JWT with `jose` (no DB call) and redirects logged-out users from `/dashboard`, `/history`, `/account` to `/login`. Its matcher excludes `/`, `/r/*`, `/_next/*`, static files and `/api/*`. Pages and API routes re-check the session and `token_version` on the server.
- `/` reads no cookies, so it stays static. Its "Analyze free" button always links to `/dashboard`.
- The landing H1 is plain HTML (the LCP element). The 3D canvas loads after it with `next/dynamic` (`ssr: false`).
- 2D fallback when: width < 768px, `prefers-reduced-motion`, `navigator.hardwareConcurrency <= 4`, or WebGL context creation fails.
- Serverless: no in-memory state. Rate limits and usage counts live in Postgres.
- Neon free plan scales to zero; first request after idle can be slower.
- Set the Vercel function region close to the Neon region.
- `/api/analyze` sets `maxDuration = 60` (check the current Vercel Hobby limit); the Gemini deadline is 45s.

## 7. Environments
| Env | Database | Notes |
|---|---|---|
| Local | Neon `dev` branch | `.env.local` |
| Test / CI | Neon `test` branch | `AI_PROVIDER=mock`, dummy secrets |
| Vercel Preview | Neon `dev` branch | Preview env vars in Vercel (never prod DB) |
| Production | Neon `main` branch | Production env vars in Vercel |

## 8. Deployment
1. Push to GitHub → GitHub Actions runs lint, typecheck, unit + integration tests, `next build`, then Playwright against the built app (`AI_PROVIDER=mock`).
2. Vercel builds and deploys automatically (preview for branches, production for `main`).
3. Migrations: run `drizzle-kit migrate` against production **manually** before merging a schema change.
