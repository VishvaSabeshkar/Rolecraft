# RoleCraft — API Guide

Base: same origin (`/api`). JSON in, JSON out. Auth = `rc_session` cookie (set by login/signup).

**Reads don't use the API.** Pages are Server Components and call the service layer directly (dashboard usage, history list, one analysis, shared report). The API is for **writes only**.

## 1. Conventions
- Success: `200`/`201` with JSON, or `204` with no body.
- Error: `{ "error": { "code": "STRING", "message": "Human text" } }`
- Mutating requests must come from an allowed `Origin` (browsers send it automatically) with `Content-Type: application/json`.

| Code | HTTP | When |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Bad input (body may include `fields`) |
| `UNAUTHENTICATED` | 401 | No/invalid session |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password |
| `FORBIDDEN_ORIGIN` | 403 | Origin check failed |
| `NOT_FOUND` | 404 | Missing or not yours |
| `EMAIL_TAKEN` | 409 | Signup with existing email |
| `PAYLOAD_TOO_LARGE` | 413 | Body > 128 KB |
| `RATE_LIMITED` | 429 | Too many login/signup/reauth attempts (`Retry-After` header) |
| `LIMIT_REACHED` | 429 | Daily analysis limit (frontend opens pricing modal); body includes `resetsAt` |
| `AI_UNAVAILABLE` | 503 | Gemini failed, timed out, hit its quota, returned invalid output, or the global cap was reached |
| `INTERNAL` | 500 | Anything else |

## 2. Routes (all mutating)
| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/api/auth/signup` | `{ name, email, password }` | 201 `{ user }` + cookie |
| POST | `/api/auth/login` | `{ email, password }` | 200 `{ user }` + cookie |
| POST | `/api/auth/logout` | – | 204, cookie cleared |
| POST | `/api/analyze` | `{ jobTitle?, cvText, jobDescription }` | 201 `{ analysis, usage }` |
| DELETE | `/api/analyses/:id` | – | 204 |
| POST | `/api/analyses/:id/share` | – | 201 `{ url }` (returns existing link if active) |
| DELETE | `/api/analyses/:id/share` | – | 204 (revokes) |
| POST | `/api/account/password` | `{ currentPassword, newPassword }` | 204, new cookie; other sessions logged out |
| DELETE | `/api/account` | `{ password }` | 204, cookie cleared |

```ts
type User = { id: string; name: string; email: string };
type Analysis = {
  id: string; jobTitle: string | null; score: number;
  matchedSkills: string[]; missingSkills: string[]; tips: string[];
  createdAt: string;
};
type Usage = { used: number; limit: 2; resetsAt: string }; // ISO, next 00:00 Asia/Colombo
```

`/api/analyze` sets `export const maxDuration = 60` (check the current Vercel Hobby maximum).

## 3. Pages that read data (no API)
| Page | Reads via |
|---|---|
| `/dashboard` | `services/usage.getUsage(userId)` |
| `/history` | `services/analysis.list(userId)` |
| `/history/[id]` | `services/analysis.get(userId, id)` + share status |
| `/r/[token]` | `services/share.resolve(token)` |

## 4. External: Google Gemini
- Called only from `lib/ai/gemini.ts` on the server.
- `AI_PROVIDER=mock` swaps in `lib/ai/mock.ts` (tests only; refused in production).
- Model from `GEMINI_MODEL`; key from `GEMINI_API_KEY`.
- Use JSON response mode (response MIME type + schema) and temperature 0.2. If the model has "thinking", keep its budget low. Verify current option names in the `@google/genai` SDK.
- **One overall deadline of 45s** shared by the call and its single retry (retry only on invalid JSON, and only if time remains).
- Expected output:
```json
{ "score": 72, "matchedSkills": ["React"], "missingSkills": ["PostgreSQL"], "tips": ["...", "...", "..."] }
```
