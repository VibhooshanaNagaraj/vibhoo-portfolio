# Production Deployment & Automation Guide

Complete runbook for setting up **Supabase**, **GitHub Actions**, and **Vercel** for Vibhooshana Nagaraj's self-updating portfolio.

---

## Phase A — Create Supabase Project (`vibhoo-portfolio`)

1. Sign in at https://supabase.com/dashboard with your account.
2. Click **New project** inside your organization.
3. Fill in the project fields:
   - **Name**: `vibhoo-portfolio`
   - **Database Password**: generate a strong password and store it in your password manager (never share it in chat or commit it to Git)
   - **Region**: **South Asia (Mumbai)** (`ap-south-1`), if listed for your plan
   - **Pricing Plan**: **Free**
4. Click **Create new project** and wait ~1–2 minutes until status shows **Active**.
5. Copy your API credentials from **Project Settings → API**:
   - **Project URL** → `SUPABASE_URL`
   - **`service_role` secret key** → `SUPABASE_SERVICE_ROLE_KEY` *(server-side only — never expose via `VITE_*`)*

---

## Phase B — Execute Database Schema (`backend/supabase/schema.sql`)

1. Open **SQL Editor → New query** in your `vibhoo-portfolio` Supabase Dashboard.
2. Copy the entire contents of `backend/supabase/schema.sql`.
3. Click **Run** (creates `github_repositories`, `leetcode_statistics`, `linkedin_updates`, `sync_status`, indexes, Row Level Security, and revokes direct `anon`/`authenticated` access).
4. Confirm in **Table Editor** that all 4 tables exist cleanly.

---

## Phase C — Local Environment Configuration & Supabase Test

1. Copy `.env.example` to `.env` in the project root:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Generate strong secrets for `SYNC_SECRET` and `CRON_SECRET`:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Fill in `.env` locally (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SYNC_SECRET`, `CRON_SECRET`, and optional `GITHUB_TOKEN`). Never commit `.env` (already ignored by `.gitignore`).
4. Verify live Supabase reads, writes, upsert deduplication, and all 4 tables:
   ```powershell
   npm run verify:supabase
   ```
5. Start backend + frontend locally:
   ```powershell
   # Terminal 1 (Express API + local 30-min node-cron scheduler)
   npm run dev:backend

   # Terminal 2 (Vite dev server)
   npm run dev
   ```

---

## Phase D — GitHub Repository Secrets & Actions (6-Hour Background Sync)

1. Push the repository to GitHub (once you review changes and approve pushing).
2. Open GitHub Repository → **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `CRON_SECRET` *(same secret configured in Vercel)*
   - `PRODUCTION_CRON_URL` *(e.g. `https://<your-vercel-domain>/api/cron/sync` — once deployed)*
   - Optional if approved: `LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_PERSON_URN`
   *(Note: GitHub Actions automatically supplies `GITHUB_TOKEN` in workflows.)*
3. Open the **Actions** tab → enable workflows if prompted → click **Sync Portfolio Integrations → Run workflow** to test manual execution. Scheduled runs execute automatically every 6 hours (`0 */6 * * *`) with `concurrency` preventing duplicate overlapping syncs.

---

## Phase E — Official LinkedIn API Authorization (Optional)

LinkedIn's Posts API (`https://api.linkedin.com/rest/posts`) requires an approved LinkedIn Developer App:
1. Create an App in the **LinkedIn Developer Portal** associated with your LinkedIn Page/Developer account.
2. Request approval for **Share on LinkedIn / Community Management / Member Social** read products matching your app use case.
3. Complete the OAuth 2.0 3-legged flow to obtain an access token (`LINKEDIN_ACCESS_TOKEN`) and retrieve your member URN (`urn:li:person:...` → `LINKEDIN_PERSON_URN`).
4. Add both values in Vercel Environment Variables and GitHub Actions Secrets.

Until approved, the portfolio preserves your structured JSON/embed updates in `public/data/linkedin-updates.json` (edit anytime without modifying frontend components) and displays a clear authorization notice.

---

## Phase F — Vercel Deployment & Cron Schedule

1. Sign in to https://vercel.com and import your GitHub repository (Framework Preset: **Vite**).
2. Add Environment Variables in **Vercel Project → Settings → Environment Variables** (`Production` + `Preview`):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SYNC_SECRET`
   - `CRON_SECRET`
   - `GITHUB_USERNAME` (`VibhooshanaNagaraj`)
   - `LEETCODE_USERNAME` (`VibhooshanaNagaraj`)
   - `GITHUB_TOKEN` *(Personal Access Token for 5,000 req/hr GitHub limit)*
   - `FRONTEND_ORIGIN` *(your production URL e.g. `https://vibhooshana.vercel.app`)*
   - Optional: `LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_PERSON_URN`
3. Deploy! `vercel.json` automatically:
   - Runs `npm install && npm --prefix backend install`
   - Routes `/api/*` to the Express Serverless handler (`api/index.js`)
   - Registers Vercel Cron `/api/cron/sync` on schedule `0 2 * * *` (**daily execution**, compatible with Vercel Hobby Free Plan; Pro users can tighten cron expressions, and GitHub Actions `PRODUCTION_CRON_URL` can additionally trigger `/api/cron/sync` every 6 hours).
4. Add your custom domain (optional) under **Vercel → Settings → Domains** and add the domain to `FRONTEND_ORIGIN`.

---

## Phase G — Post-Deployment Live Verification

```powershell
# 1. Backend health & Supabase mode
curl https://<your-domain>/api/health

# 2. GitHub, LeetCode & LinkedIn endpoints
curl https://<your-domain>/api/github/repositories
curl https://<your-domain>/api/leetcode/statistics
curl https://<your-domain>/api/linkedin/updates
curl https://<your-domain>/api/sync/status

# 3. Protected manual refresh (requires SYNC_SECRET)
curl -X POST https://<your-domain>/api/sync/refresh -H "Authorization: Bearer YOUR_SYNC_SECRET"

# 4. Cron endpoint security check (without header must return 401; with CRON_SECRET returns 200)
curl https://<your-domain>/api/cron/sync
curl https://<your-domain>/api/cron/sync -H "Authorization: Bearer YOUR_CRON_SECRET"
```

