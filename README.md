<p align="center">
  <img src="brand/rolecraft-logo-horizontal.svg" alt="RoleCraft" width="280" />
</p>

# RoleCraft: CV and Job Description Matching

## Overview

RoleCraft is a web application that evaluates how well a candidate's CV matches a specific job description. The user pastes both texts, and the system returns a match score (0–100), the skills that match, the skills that are missing, and three targeted recommendations to tailor the CV for the role.

The analysis is performed by a large language model (Google Gemini). Its output is validated against a strict schema before it is shown or stored. Each result is saved to the user's history and can be shared through a signed, revocable read-only link.

The system is built as a lightweight full-stack application with a focus on security, performance and search visibility.

## Key Features

- CV and job description analysis with a 0–100 match score
- Identification of matched and missing skills
- Three actionable recommendations per analysis
- User accounts with secure session-based authentication
- Analysis history, visible only to its owner
- Shareable reports using HMAC-signed links that can be revoked
- Server-enforced daily usage limit per user, plus a global daily cap
- Account management: password change and full account deletion
- Privacy by design: the raw CV and job description text is never stored

## System Architecture

RoleCraft is a layered modular monolith: one Next.js application serves the frontend and backend and is deployed serverless on Vercel.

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
cp .env.example .env.local
npm run db:migrate
npm run dev
```

The application runs at `http://localhost:3000`.

### Environment Variables

| Variable           | Description                               |
| ------------------ | ----------------------------------------- |
| `DATABASE_URL`     | Neon PostgreSQL connection string         |
| `JWT_SECRET`       | Secret for signing session tokens         |
| `HMAC_SECRET`      | Secret for signing share links            |
| `GEMINI_API_KEY`   | Google Gemini API key                     |
| `GEMINI_MODEL`     | Gemini model name                         |
| `APP_URL`          | Public URL of the application             |
| `GLOBAL_DAILY_CAP` | Maximum analyses per day across all users |

## Documentation

Detailed design documents are in [`docs/`](docs/): product requirements, architecture, security, database, API and design system.

## Disclaimer

RoleCraft is a portfolio project. Results are AI-generated guidance and should not be treated as a hiring decision or professional career advice.

## Author

**Sabeshkar S R**
Undergraduate, Faculty of Computing (Data Science), SLIIT

## License

This project is licensed under the [MIT License](LICENSE).
