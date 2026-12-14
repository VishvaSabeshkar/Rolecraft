# AGENTS.md — How to work on RoleCraft

You are a coding agent working on **RoleCraft**, a lightweight CV ↔ job description matcher (Next.js + TypeScript + Neon Postgres + Gemini, on Vercel). Keep it small, secure and fast.

## 1. Read first (in this order)
1. `docs/essentials.md`: one-page summary and open decisions
2. `docs/PRD.md`: what to build (and what not to)
3. `docs/architecture.md`: structure and flows
4. `docs/security.md`: non-negotiable rules
5. `docs/database.md`, `docs/api-guide.md`
6. `docs/design-system.md`, `docs/code-style.md`

If the docs and the code disagree, **stop and ask**. Don't guess.

## 2. Hard rules
- **Scope**: build only what `PRD.md` lists. No blog, no guides, no payments, no uploads, no emails, no password reset.
- **Reads vs writes**: pages read data through `lib/services`; API routes are for writes only. Don't add GET API routes.
- **Security**: follow `security.md` exactly. Never weaken a check to make something work.
- **Secrets**: never hardcode, log or commit secrets. Only `process.env` in server-only files.
- **Client/server split**: client components never import `lib/db`, `lib/auth`, `lib/ai`, `lib/security`.
- **Design**: use design tokens only. No new colours, fonts or shadows. No purple/blue-violet gradients.
- **Motion**: 3D and decorative animation on `/` only. `/` must stay static: never read cookies or the session there.
- **Dependencies**: don't add a package unless the docs list it, or you explain why and get approval.
- **Database**: schema changes only through a new Drizzle migration; never edit an applied one.
- **AI output**: always Zod-validate; render as plain text.

## 3. How to work
1. Restate the task in 1–3 lines and list the files you'll touch.
2. Make the smallest change that completes it.
3. Add or update tests (unit for `lib/`, integration for API routes).
4. Run `npm run lint && npm run typecheck && npm test && npm run build`. All must pass.
5. Summarise: what changed, how to verify, any follow-ups.

## 4. Build order
1. Project setup (Next.js, Tailwind tokens, fonts, env validation, Drizzle + Neon)
2. Auth (signup, login, logout, session middleware, rate limits)
3. Analyze (Gemini client, prompt, schema, daily limit, dashboard UI)
4. History + share links + shared page
5. Account (change password, delete)
6. Pricing modal + toasts
7. Security headers, privacy page, error/empty states, SEO (metadata, OG image, sitemap, robots)
8. Landing page + 3D scroll animation (last)
9. Tests, CI, deploy

## 5. Skills available
- `emil-design-eng`: interaction polish and motion rules.
- `threejs-react-three-fiber`: the landing 3D scene.
- `webapp-testing`: Playwright tests.
- `frontend-design`: overall visual quality. The design system in this repo wins over any skill's suggestion.

## 6. Done means
- Matches the PRD acceptance criteria.
- No new lint/type errors; tests pass.
- No secrets, personal data or `console.log` left in code.
- Works at mobile width (375px) and with keyboard only.

> Using Claude Code? Copy this file to `CLAUDE.md` (or add `@AGENTS.md` inside `CLAUDE.md`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
