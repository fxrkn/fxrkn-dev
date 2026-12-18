# Pre-Launch Checklist

Tasks deferred until before going live.

- [ ] Move the site domain DNS to Cloudflare (registrar: GoDaddy; change nameservers there), then build with `SITE_URL` and `npx wrangler deploy --domain <domain>`. Worker code is uploaded (2026-12-18) but has no route yet.
- [x] Create Cloudflare account resources: D1 `personal-site`, R2 `personal-site-media`, R2 `personal-site-cv` (2026-12-18).
- [x] Replace placeholder `database_id` in `wrangler.jsonc` with the real one (2026-12-18). Local dev data lives in a file named after this id; it was copied over so nothing was lost.
- [x] Apply migrations remotely: `npx wrangler d1 migrations apply personal-site --remote` (2026-12-18, 0001–0007).
- [ ] Upload CV to the CV bucket (strip PDF metadata first).
- [ ] Create GitHub read-only token, store with `wrangler secret put`.
- [ ] Measure login CPU time on Cloudflare; tune `ITERATIONS` in `src/lib/auth/password.ts` (<10ms) and regenerate `DUMMY_HASH`.
- [ ] Create admin remotely: `npm run admin:create -- <username> --remote`.
- [ ] Enable Bot Fight Mode + a rate limiting rule (protect Workers 100k/day quota).
- [ ] Worker: redirect `/` by browser language (Accept-Language), fallback `/en/`.
