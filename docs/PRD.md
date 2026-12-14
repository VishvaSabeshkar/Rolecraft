# RoleCraft — Product Requirements (PRD)

## 1. What we're building
RoleCraft is a small web app that compares a **CV** with a **job description** and returns:
- a **match score** (0–100)
- **matched skills**
- **missing skills**
- **3 tips** to improve the CV for that job

## 2. Who it's for
- **Job seekers** (students, graduates, early-career) who want a quick check before applying.
- **Recruiters reviewing the portfolio**: the app exists to show full-stack, security, SEO and AI skills.

## 3. Goals and non-goals
**Goals**
- Very lightweight: 9 small pages, 1 AI feature.
- Secure by default (hashing, JWT, HMAC, TLS, rate limits).
- Runs at $0 on free tiers.
- Landing page that is fast, keyword-optimised and has a scroll-driven 3D animation.

**Non-goals (out of scope)**
- No blog or guide pages.
- No real payments.
- No file uploads (CV is pasted as text).
- No email sending (no verification, **no password reset**: a forgotten password means a new account; the signup page says so).
- No admin panel.
- No decorative animation outside the landing page. Allowed elsewhere: loading indicator, modal/toast entrance, button press feedback.

## 4. Pages
| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing page: 3D scroll story + "Analyze free" CTA |
| `/signup` | Public | Create account |
| `/login` | Public | Log in |
| `/dashboard` | Logged in | Paste CV + job description, run analysis, see result |
| `/history` | Logged in | List of past analyses |
| `/history/[id]` | Logged in (owner only) | One saved analysis, share controls |
| `/r/[token]` | Public, read-only | Shared report via signed link |
| `/account` | Logged in | Change password, log out, delete account |
| `/privacy` | Public | Short privacy notice (what's stored, Gemini free-tier data use, retention) |

Plus `not-found` and error pages. Pricing is a **modal**, not a page.

## 5. User stories and acceptance criteria

### 5.1 Visitor
- Sees the landing page with the 3D scroll story (5 sections: hero → paste → AI scan → score → secure).
- Clicking **Analyze free** goes to `/dashboard`; logged-out visitors are redirected to `/login` (with a "Create an account" link).
- Can open a shared report link; sees the report only, read-only.

### 5.2 Sign up
- Fields: name, email, password.
- Email must be valid; password at least 10 characters.
- Page shows: "There's no password recovery in this demo, so keep your password safe." and a link to `/privacy`.
- Duplicate email → "An account with this email already exists."
- On success → logged in, redirected to `/dashboard`.

### 5.3 Log in / log out
- Wrong email or password → "Invalid email or password." (never says which one).
- 5 failed attempts in 15 minutes for the same email or IP → blocked for the rest of the window.
- Log out clears the session cookie and returns to `/`.
- Visiting a logged-in page without a session → redirect to `/login`.

### 5.4 Analyze
- Inputs: job title (optional, max 120 chars), CV text (100–15,000 chars), job description (100–8,000 chars).
- A visible note: "Don't paste phone numbers, addresses or ID numbers. Text is processed by Google Gemini." with a link to `/privacy`.
- Shows remaining analyses today ("1 of 2 left · resets at 00:00 Sri Lanka time").
- Shows a loading indicator while waiting.
- Result shows score, matched skills, missing skills, 3 tips.
- Result is saved to history automatically.
- AI failure → "We couldn't analyze this right now. Try again in a minute." and the attempt does **not** count toward the limit.

### 5.5 Free limit and pricing modal
- **2 analyses per user per day**, reset at **00:00 Asia/Colombo**.
- Enforced on the server.
- 3rd attempt → API returns `LIMIT_REACHED` → frontend opens the pricing modal.
- Modal: Free (current), Pro, Team. Buttons show a toast "Payments coming soon". No navigation.
- Modal shows: "Demo project — payments are not enabled."
- After the limit, the dashboard form is replaced by an empty state: "You've used today's 2 free analyses. They reset at 00:00 Sri Lanka time." plus a "See plans" button.
- If the site-wide daily cap is reached: "RoleCraft is busy today. Try again tomorrow."

### 5.6 History
- List: date, job title, score; newest first.
- Empty state: "No analyses yet" + "Analyze a CV" button.
- Open one; delete one (with confirm).
- Users can only see their own analyses (others → 404).

### 5.7 Share
- Owner can create one share link per analysis.
- Link is HMAC-signed; tampering → 404.
- Owner can revoke; revoked link → 404.
- Shared page shows score, skills and tips only — never the user's name or email.

### 5.8 Account
- Change password (requires current password); logs out other sessions.
- Delete account (requires password) → deletes user, analyses and share links.

## 6. SEO (keywords only)
- Only `/` is indexable. Everything else is `noindex` (meta tag or `X-Robots-Tag`).
- Target keywords used in title, meta description, H1/H2 and landing copy:
  "CV job description match", "resume match score", "ATS CV checker", "missing skills in CV", "tailor CV to job description".
- `sitemap.xml` lists `/` only. `robots.txt` disallows `/dashboard`, `/history`, `/account`, `/api/` (not `/r/`, which uses `X-Robots-Tag: noindex`).
- Open Graph + Twitter card metadata and a 1200×630 `opengraph-image` (logo + headline) so shared links show a preview.
- Data retention: analyses are deleted after 12 months.

## 7. Success criteria
- Full flow works on the live Vercel URL.
- Lighthouse on `/` (desktop): Performance ≥ 90, SEO ≥ 95, Accessibility ≥ 90.
- All tests pass in CI.

## 8. Branding
- Name: **RoleCraft**. Logo: teal document + pen nib (see `brand/`).
- Colours and type: see `design-system.md`.
