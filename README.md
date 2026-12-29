# RoleCraft: CV and job description matching

[![CI](https://github.com/VishvaSabeshkar/Rolecraft/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/VishvaSabeshkar/Rolecraft/actions/workflows/ci.yml)
[![Live site](https://img.shields.io/badge/live-rolecraft--cv-10B981)](https://rolecraft-cv.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

## Overview

RoleCraft compares a CV with a job description. You paste both texts, and it returns a match score from 0 to 100, the skills that match, the skills that are missing and three tips for tailoring the CV to that job.

Google Gemini does the analysis. The app checks each answer against a fixed schema before showing or saving it. Results go into a private history, and the owner can share one through a signed, read-only link and turn that link off later.

RoleCraft is a portfolio project. It gives guidance to job seekers and is not meant for screening candidates.

Live application: https://rolecraft-cv.vercel.app

System documentation: [RoleCraft Documentation.pdf](RoleCraft%20Documentation.pdf)

## Key features

- Match score, matched and missing skills, and three tips for each analysis
- CV import from Word (.docx) files. The file is read in the browser and never uploaded
- History with search and a chart of past scores
- Read-only share links that can be turned off
- Account page for changing the name or password, logging out other devices, downloading data and deleting the account
- Limit of two analyses per user per day, plus a daily cap for the whole site
- 3D landing page, with a 2D version for phones and slower computers
- CI/CD pipeline that tests every push
- Search engine optimization for the public landing page

## Tools and technologies

| Area                 | Tools                                                 |
| -------------------- | ----------------------------------------------------- |
| Frontend             | Next.js (App Router), React, TypeScript, Tailwind CSS |
| 3D landing page      | three.js, React Three Fiber                           |
| Backend              | Next.js API routes, Zod, Google Gemini API            |
| Database             | PostgreSQL on Neon, Drizzle ORM                       |
| Login and signatures | bcryptjs, jose (JWT), Node.js crypto (HMAC)           |
| Testing              | Vitest, Playwright                                    |
| CI/CD and hosting    | GitHub Actions, Vercel                                |

## System architecture

One Next.js application serves both the pages and the API. It runs as serverless functions on Vercel.

```
Browser ──HTTPS──▶ Next.js on Vercel
                    ├─ Pages       (server and client components)
                    ├─ proxy.ts    (redirects logged-out visitors)
                    └─ API routes  (all write operations)
                          └─ Services
                                ├─▶ PostgreSQL (Neon)
                                └─▶ Google Gemini API
```

The code is split into four layers:

| Layer        | Location              | What it does                                 |
| ------------ | --------------------- | -------------------------------------------- |
| Presentation | `app/`, `components/` | Pages and user interface                     |
| API          | `app/api/`            | Checks the origin, the session and the input |
| Service      | `lib/services/`       | Rules for accounts, analyses and share links |
| Data         | `lib/db/`             | Database schema and queries                  |

## How an analysis works

1. The API checks where the request came from, the user's session and the size of the request. Zod validates the text.
2. One analysis is reserved from the user's daily limit and from the site-wide cap.
3. The CV and job description are sent to Gemini, which must answer in JSON. The time limit is 45 seconds, retry included.
4. The answer is checked against the schema. If it is invalid, the app asks once more and then gives up.
5. The job title and the result are saved. If the analysis fails, the user gets the reserved analysis back.

## Security and privacy

- Passwords are hashed with bcrypt at cost factor 12.
- Sessions are JWTs in `httpOnly` cookies. Changing the password logs out every other device.
- Share links are signed with HMAC-SHA256 and checked with a timing-safe comparison.
- Login, signup and password confirmation allow five attempts before a temporary block.
- Write requests from other websites are refused.
- Every response carries a Content Security Policy, HSTS and other security headers.

RoleCraft does not store the text of the CV or the job description. Saved analyses are deleted after 12 months. Gemini runs on its free plan, so Google's own terms apply to the text it receives. The [privacy page](https://rolecraft-cv.vercel.app/privacy) explains this to users.

## Testing

| Type        | Tool       | Tests | What they cover                            |
| ----------- | ---------- | ----- | ------------------------------------------ |
| Unit        | Vitest     | 126   | Validation, security code and AI answers   |
| Integration | Vitest     | 53    | API routes with a real PostgreSQL database |
| End-to-end  | Playwright | 23    | Full user journeys in Chromium             |

The tests use a fake AI provider, so they never spend the Gemini quota.

They also found a real security bug. When the database was slow, login attempts sent at the same moment could pass the limit of five. Attempts for the same account now wait for each other through a PostgreSQL advisory lock, and a test covers the case.

## CI/CD pipeline

GitHub Actions runs two jobs on every push. Together they take about four minutes.

```
Push to GitHub
   │
   ▼
Job 1: Code check and build
   dependency audit → types → lint → formatting → unit tests → production build
   │
   ▼
Job 2: API and browser tests
   test database migrations → integration tests → end-to-end tests
   │
   ▼
Vercel production release (main branch)
```

Job 2 starts only if job 1 passes. Vercel builds each push to `main` and is set to wait for both jobs before the new version goes live. Until then, visitors keep using the previous version.

The pipeline has its own Neon database branch, so tests never touch development or production data. If a browser test fails, its report can be downloaded from GitHub for seven days.

## Search engine optimization (SEO)

The landing page scored 100 for SEO in Google PageSpeed Insights, on mobile and desktop (22 December 2026).

- The page is static, so its full text is in the HTML before any JavaScript runs.
- The title, description and headings use phrases that people search for, such as "resume match score" and "missing skills in your CV".
- A canonical URL makes variations of the address count as one page.
- The app generates its own `sitemap.xml` and `robots.txt`.
- Shared links show a preview with a title, a description and a 1200×630 image.

Only the landing page should appear in search results. Private pages, login, signup and shared reports are marked `noindex`, and browser tests check this on every push.

## How to run

You need Node.js 26, a [Neon](https://neon.com) PostgreSQL database and a [Google AI Studio](https://aistudio.google.com) API key.

Clone the repository and install the packages:

```bash
git clone https://github.com/VishvaSabeshkar/Rolecraft.git
cd Rolecraft
npm install
```

Copy `.env.example` to a new file named `.env.local` and fill in the values:

| Variable           | Value                                                        |
| ------------------ | ------------------------------------------------------------ |
| `DATABASE_URL`     | Neon connection string, ending in `sslmode=require`          |
| `JWT_SECRET`       | Secret for signing sessions                                  |
| `HMAC_SECRET`      | Secret for signing share links                               |
| `GEMINI_API_KEY`   | Google AI Studio API key                                     |
| `GEMINI_MODEL`     | Gemini model name, for example `gemini-3.5-flash-lite`       |
| `APP_URL`          | Address of the app, `http://localhost:3000` on your computer |
| `GLOBAL_DAILY_CAP` | Maximum analyses per day for all users together              |
| `AI_PROVIDER`      | `gemini`, or `mock` to run without calling Gemini            |

The two secrets must be different. Run this command once for each:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Create the database tables and start the app:

```bash
npm run db:migrate
npm run dev
```

It runs at `http://localhost:3000`.

### Running the tests

The unit tests need no setup:

```bash
npm test
```

The other tests need a separate, empty database. Put its `DATABASE_URL` in a file named `.env.test.local`, then run:

```bash
npm run db:migrate:test
npx playwright install chromium
npm run test:integration
npm run test:e2e
```

## Limitations

- The results come from an AI model and can be incomplete or wrong. They are not career advice.
- The pricing plans in the app are a demo. No payments are processed.
