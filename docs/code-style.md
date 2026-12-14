# RoleCraft — Code Style

## 1. Tooling
- TypeScript `strict: true`, `noUncheckedIndexedAccess: true`.
- ESLint (Next.js config) + Prettier (2 spaces, double quotes, semicolons, width 100).
- Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`, `db:generate`, `db:migrate`.
- CI must pass `lint`, `typecheck`, `test`, `build` and `test:e2e` before merge (CI uses dummy env values).

## 2. Naming
| Thing | Style | Example |
|---|---|---|
| Components | PascalCase file + export | `ScoreRing.tsx` |
| Other files | kebab-case | `rate-limit.ts` |
| Functions / variables | camelCase | `reserveDailySlot` |
| Types / Zod schemas | PascalCase / `xxxSchema` | `Analysis`, `analyzeSchema` |
| Constants | UPPER_SNAKE | `DAILY_LIMIT` |
| DB columns | snake_case | `created_at` |

## 3. TypeScript
- No `any`. Use `unknown` and narrow.
- Infer types from Zod: `type AnalyzeInput = z.infer<typeof analyzeSchema>`.
- Named exports (default export only where Next.js requires it: pages, layouts).
- Prefer `const` and small pure functions.

## 4. React / Next.js
- Server Components by default. Add `"use client"` only for interactivity.
- No data fetching with `useEffect` when a Server Component can do it.
- Client components never import from `lib/db`, `lib/auth`, `lib/ai` or `lib/security`.
- Keep components under ~150 lines; split when bigger.
- Accessibility: labels on all inputs, buttons have text or `aria-label`, keyboard focus visible.
- Styling: Tailwind classes with design-system tokens only (`bg-canvas`, `text-ink`). No raw hex in components.

## 5. API routes
API routes exist for **writes only**; pages read through services. Every route follows the same shape:
1. Check `Origin` (mutating methods).
2. Get session (if private).
3. Parse body with Zod.
4. Call one service function.
5. Return JSON; map known errors to codes in `api-guide.md`.

Use a shared `AppError(code, status, message)` class and one `handleError()` helper.

## 6. Errors and logging
- Throw `AppError` for expected cases; let unknown errors become `INTERNAL`.
- Never swallow errors silently.
- Never log personal data, secrets or tokens.

## 7. Tests
- Unit: `tests/unit/*.test.ts` (Vitest) for `lib/` helpers.
- Integration: `tests/integration/*.test.ts` against the Neon `test` branch, Gemini mocked.
- E2E: `tests/e2e/*.spec.ts` (Playwright) against `next build && next start` with `AI_PROVIDER=mock` (the Vitest mock doesn't reach a real server): happy path, logged-out redirect, no CSP violations on `/`.
- Unique test emails per run; seed with `scripts/seed.ts`.
- Name tests by behaviour: `it("rejects a tampered share token")`.
- Every bug fix adds a test.

## 8. Git
- Branch: `feat/…`, `fix/…`, `chore/…`.
- Commits: Conventional Commits (`feat: add share links`).
- Small PRs; one concern each.
- Never commit `.env*` (except `.env.example`).

## 9. Comments
- Explain **why**, not what.
- Security-relevant code gets a one-line comment naming the threat it stops.
