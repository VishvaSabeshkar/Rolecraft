# RoleCraft — Database

PostgreSQL on **Neon** (free plan: 1 GB per project). Schema in `lib/db/schema.ts` (Drizzle). Migrations in `drizzle/` via `drizzle-kit`.

## 1. Tables

### `users`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | `gen_random_uuid()` |
| `name` | varchar(80) | |
| `email` | varchar(254) UNIQUE | stored lowercased + trimmed |
| `password_hash` | text | bcrypt |
| `token_version` | integer default 0 | bump to invalidate sessions |
| `created_at` | timestamptz default now() | |
| `updated_at` | timestamptz default now() | |

### `analyses`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → users.id ON DELETE CASCADE | indexed |
| `job_title` | varchar(120) null | |
| `score` | smallint | CHECK 0–100 |
| `matched_skills` | jsonb | `string[]` |
| `missing_skills` | jsonb | `string[]` |
| `tips` | jsonb | `string[]` (3) |
| `model` | varchar(64) | Gemini model used |
| `created_at` | timestamptz default now() | |

Index: `(user_id, created_at DESC)`.
Raw CV and job description are **not stored**.

### `share_links`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | used in the signed token |
| `analysis_id` | uuid FK → analyses.id ON DELETE CASCADE | UNIQUE (one link per analysis) |
| `user_id` | uuid FK → users.id ON DELETE CASCADE | |
| `revoked_at` | timestamptz null | set on revoke |
| `created_at` | timestamptz default now() | |

Re-sharing after revoke: delete the old row and create a new one (new id → new link) in one `db.batch([...])` call, since the Neon HTTP driver has no interactive transactions (verify against the installed driver version).

### `usage_daily`
| Column | Type | Notes |
|---|---|---|
| `user_id` | uuid FK → users.id ON DELETE CASCADE | |
| `day` | date | date in Asia/Colombo |
| `count` | smallint default 0 | |
PK: `(user_id, day)`.

### `usage_global`
| Column | Type | Notes |
|---|---|---|
| `day` | date PK | Asia/Colombo |
| `count` | integer default 0 | all users combined |

### `login_attempts`
| Column | Type | Notes |
|---|---|---|
| `id` | bigserial PK | |
| `kind` | varchar(10) | `login`, `signup` or `reauth` |
| `email` | varchar(254) null | lowercased (login) |
| `user_id` | uuid null | (reauth) |
| `ip_hash` | varchar(64) | HMAC of IP |
| `created_at` | timestamptz default now() | |
Indexes: `(kind, email, created_at)`, `(kind, ip_hash, created_at)`, `(kind, user_id, created_at)`.
Only **failed** logins/reauths and all signups are recorded. Rows older than 24h are deleted.

## 2. Relationships
```
users 1──* analyses 1──0..1 share_links
users 1──* usage_daily
```
Deleting a user deletes everything of theirs (cascade).

## 3. Daily limit (atomic)
Reserve a slot in one statement so two parallel requests can't both pass:
```sql
INSERT INTO usage_daily (user_id, day, count)
VALUES ($1, (now() AT TIME ZONE 'Asia/Colombo')::date, 1)
ON CONFLICT (user_id, day)
DO UPDATE SET count = usage_daily.count + 1
WHERE usage_daily.count < 2
RETURNING count, day;
```
- No row returned → limit reached.
- Do the same for `usage_global` against `GLOBAL_DAILY_CAP`.
- If the AI call fails, release the slot **for the returned `day`** (not "today", which may have rolled over at midnight):
  `UPDATE usage_daily SET count = count - 1 WHERE user_id = $1 AND day = $2 AND count > 0;`
- A function killed by the Vercel timeout never releases its slot. Accepted (rare).
- In Drizzle, write the conditional upsert with `onConflictDoUpdate({ ..., setWhere })` or a `sql` template. `sql` templates are parameterised, so they're allowed.

## 4. Rules
- All queries through Drizzle (parameterised). No string-built SQL.
- Every analysis/share query includes `user_id`.
- Timestamps in UTC (`timestamptz`); only `usage_daily.day` uses Asia/Colombo.
- Neon branches: `main` (prod), `dev`, `test`.
- Schema changes = new migration file. Never edit an applied migration.
- Retention: delete analyses older than 12 months and `usage_daily` rows older than 7 days (on write).
- `scripts/seed.ts` creates a demo user and 3 analyses on the `dev`/`test` branch. Tests use a unique email per run (e.g. `test+{timestamp}@example.com`).

## 5. Size estimate
One analysis ≈ 2 KB → 1 GB holds hundreds of thousands. Storage is not a concern.
