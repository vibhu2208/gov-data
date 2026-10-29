# MyGovResult — Government Job Pipeline + Public Site

Phase-wise scraper + admin CMS + public SEO/PWA website.

## Stack

- **Site + Admin:** Next.js (`apps/web`) — public pages at `/`, admin at `/admin` (port **3000**)
- **Legacy admin package:** `apps/admin` kept for Prisma seed / schema; runtime admin lives in `apps/web`
- **Worker:** Python (`services/scraper`) — polite crawl, PDF storage, extraction, validation
- **Postgres + Redis:** Docker Compose (local) or Supabase `DATABASE_URL`
- **Storage:** Supabase S3-compatible API, with **local disk fallback** if S3 is unreachable

## Quick start

```bash
# 1. Infrastructure (optional local Postgres/Redis)
docker compose up -d

# 2. Site + admin (same origin)
cd apps/web
cp ../../.env .env
npx prisma db push   # or from apps/admin
npx prisma generate
npx tsx prisma/seed-demo.ts
npm run dev
# Public:  http://localhost:3000
# Admin:   http://localhost:3000/admin  password: admin123

# From repo root:
npm run web

# Optional seed sources into DB:
npm run admin:seed

# 4. Scraper worker
cd services/scraper
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
python main.py
```

Domain cutover steps: see [`apps/web/DEPLOY.md`](apps/web/DEPLOY.md).

## Admin password

Default: `admin123` (set `ADMIN_PASSWORD` in `.env`).

## Phases implemented

**Pipeline**
1. DB schema + admin (manual entry, scraper start/stop/cron)
2. SSC fetcher + evidence hash/storage
3. PDF text (PyMuPDF / pdfplumber / Tesseract)
4. Validation, dedupe, admit/result linking
5. Claude extraction when `ANTHROPIC_API_KEY` is set
6. UPSC / NTA / IBPS / SBI / Employment News adapters + dashboard health
7. Shadow mode default, evidence recheck cron, auto-pause on zero-item streak

**Public website (`apps/web`)**
1. Brand shell (MyGovResult logos, navy/terracotta palette, EN/HI chrome)
2. Published jobs / admit cards / results wired to the same Postgres
3. SEO: metadata, JSON-LD, robots, sitemaps, trust pages
4. PWA manifest + service worker (production builds) + install prompt
5. Search filters + exam/department/state/qualification hubs
6. Domain cutover checklist in `apps/web/DEPLOY.md`

## Notes

- Supabase project host `db.ofndjebukrtoklblkhyo.supabase.co` did not resolve from this machine; local Postgres on port **5433** is used. Swap `DATABASE_URL` when Supabase is available.
- Rotate DB/S3 credentials — they were shared in chat.
- Obey robots.txt; do not bypass blocks or rotate IPs.
