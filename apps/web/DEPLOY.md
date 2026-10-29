# Deploy MyGovResult (domain cutover)

Local development uses `http://localhost:3000` (public site) and `http://localhost:3000/admin` (password-protected admin).

When your domain is ready:

1. Set production env on the host (Vercel recommended for `apps/web`):
   - `DATABASE_URL` — Postgres
   - `NEXT_PUBLIC_SITE_URL=https://your-domain.in`
   - `ADMIN_PASSWORD` / `SESSION_SECRET`
2. Point DNS at Cloudflare, then to Vercel.
3. Deploy `apps/web` from this monorepo (`Root Directory: apps/web`).
4. Admin is at `https://your-domain.in/admin` — keep the password private.
5. Submit in Google Search Console and Bing Webmaster Tools:
   - `https://your-domain.in/sitemap.xml`
   - `https://your-domain.in/news-sitemap.xml`
6. Verify Rich Results on a sample job page.
7. Test PWA install on Android Chrome over HTTPS (required for install prompts).

Ads/consent stay off until AdSense approval.
