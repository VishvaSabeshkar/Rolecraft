<p align="center">
  <img src="brand/rolecraft-logo-horizontal.svg" alt="RoleCraft logo" width="320" />
</p>

<p align="center">
  <strong>Paste your CV and a job description. Get a match score, matched and missing skills, and 3 tips to tailor your CV.</strong>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-black?logo=nextdotjs" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="PostgreSQL on Neon" src="https://img.shields.io/badge/Postgres-Neon-00E599?logo=postgresql&logoColor=white" />
  <img alt="Google Gemini" src="https://img.shields.io/badge/AI-Google_Gemini-4285F4?logo=googlegemini&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel" />
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-teal" />
</p>

> 🚧 **Work in progress.** RoleCraft is a portfolio project, built step by step. Live demo link coming soon.

---

## ✨ What it does

RoleCraft compares a **CV** with a **job description** and returns:

- 🎯 **Match score** (0–100)
- ✅ **Matched skills**
- ❌ **Missing skills**
- 💡 **3 tips** to improve the CV for that job

Results are saved to your history, and you can share a read-only report with a **signed, revocable link**.

## 🧩 Features

- 🔐 Sign up / log in with hashed passwords and a secure session cookie
- 🤖 AI CV ↔ job description analysis with Google Gemini (validated JSON output)
- 📊 Free daily limit (2 analyses per user per day) enforced on the server
- 🗂️ History of past analyses (only the owner can see them)
- 🔗 Share links signed with HMAC, which can be revoked at any time
- 👤 Account page: change password, delete account and all data
- 🌐 SEO-optimised landing page with a scroll-driven 3D animation (React Three Fiber) and a 2D fallback on mobile / reduced motion

## 🛠️ Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js (App Router), React, TypeScript (strict) |
| Styling & motion | Tailwind CSS v4, Motion, three.js + React Three Fiber |
| Database | PostgreSQL on Neon, Drizzle ORM + drizzle-kit |
| Auth & security | bcryptjs, jose (JWT in httpOnly cookie), HMAC-SHA256, Zod, rate limiting, security headers |
| AI | Google Gemini API (`@google/genai`) |
| Testing & CI | Vitest, Playwright, GitHub Actions |
| Hosting | Vercel |

## 🔒 Security highlights

- Passwords hashed with **bcrypt** (cost 12); sessions are **JWTs** in `httpOnly` cookies with server-side revocation (`token_version`)
- Share links are **HMAC-signed** and checked with a timing-safe compare
- **Rate limits** on login, signup and password re-entry, stored in Postgres (works on serverless)
- **Zod** validation on every input and on the AI response
- Raw CV and job description text are **not stored**; only the result is saved
- Strict security headers (CSP, HSTS, frame protection)

Full details: [`docs/security.md`](docs/security.md)

## 🏗️ Architecture

One Next.js app (frontend + backend) deployed **serverless** on Vercel:

```
Browser ──HTTPS──▶ Next.js on Vercel
                    ├─ Pages (React Server and Client Components)
                    ├─ Middleware (session verification for private routes)
                    └─ API routes (write operations)
                          ├─▶ PostgreSQL (Neon) via Drizzle ORM
                          └─▶ Google Gemini API
```

| Layer        | Responsibility                                                             |
| ------------ | -------------------------------------------------------------------------- |
| Presentation | Pages and UI components; no direct database or secret access on the client |
| API          | Input validation, authentication and error mapping                         |
| Service      | Business logic (auth, analysis, sharing, usage limits)                     |
| Data         | Database schema and queries                                                |

## Analysis Flow

1. **Request validation**: The request origin, session and body size are checked, and the input is validated with Zod.
2. **Usage reservation**: A daily usage slot is reserved atomically for the user and against the global cap.
3. **AI analysis**: The CV and job description are sent to Gemini in JSON mode with a fixed time limit and one retry.
4. **Output validation**: The model response is validated against a strict schema. Invalid output is rejected.
5. **Persistence**: Only the structured result and job title are stored. If the AI call fails, the usage slot is released.

## Security

- Passwords hashed with bcrypt (cost factor 12)
- JWT sessions in `httpOnly` cookies, revocable server-side through a token version
- HMAC-SHA256 signed share links verified with a timing-safe comparison
- Database-backed rate limiting on login, signup and password re-entry
- Origin checks on all write requests
- Content Security Policy, HSTS and other security headers
- Schema validation on all user input and on all AI output
- Data retention policy: analyses deleted after 12 months

## Tech Stack

**Frontend**

- Next.js (App Router), React, TypeScript
- Tailwind CSS
- three.js and React Three Fiber (landing page)

**Backend**

- Next.js API routes (Node.js runtime)
- Zod

**Database**

- PostgreSQL (Neon)
- Drizzle ORM and drizzle-kit

**Authentication and Security**

- bcryptjs, jose (JWT), Node.js crypto (HMAC)

**AI**

- Google Gemini API (`@google/genai`)

**Testing and Deployment**

- Vitest, Playwright
- GitHub Actions
- Vercel

## Getting Started

### Prerequisites

- Node.js (LTS)
- A Neon PostgreSQL database
- A Google AI Studio API key

### Installation

```bash
git clone https://github.com/<your-username>/rolecraft.git
cd rolecraft
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

## 📚 Documentation

| Doc | What's inside |
|---|---|
| [essentials.md](docs/essentials.md) | One-page summary and locked decisions |
| [PRD.md](docs/PRD.md) | What to build (and what not to) |
| [architecture.md](docs/architecture.md) | Structure, layers and key flows |
| [security.md](docs/security.md) | Security rules |
| [database.md](docs/database.md) | Tables and migrations |
| [api-guide.md](docs/api-guide.md) | API routes and error codes |
| [design-system.md](docs/design-system.md) | Colours, type and components |
| [code-style.md](docs/code-style.md) | Code conventions |
| [AGENTS.md](AGENTS.md) | Rules for AI coding agents working on this repo |

## 🗺️ Roadmap

- [ ] Project setup (Next.js, Tailwind tokens, env validation, Drizzle + Neon)
- [ ] Auth (signup, login, logout, session middleware, rate limits)
- [ ] Analyze (Gemini, daily limit, dashboard)
- [ ] History + share links
- [ ] Account (change password, delete)
- [ ] Pricing modal + toasts
- [ ] Security headers, privacy page, error states, SEO
- [ ] Landing page + 3D scroll animation
- [ ] Tests, CI, deploy

## 👤 Author

**Sabeshkar S R**: Data Science undergraduate at SLIIT, building full-stack and AI projects.

## 📄 License

[MIT](LICENSE)
