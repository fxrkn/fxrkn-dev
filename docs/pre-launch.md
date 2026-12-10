# Pre-Launch Checklist

Tasks deferred until before going live.

- [ ] Move fxrkn.dev DNS to Cloudflare.
- [ ] Create Cloudflare account resources: D1 `fxrkn-dev`, R2 `fxrkn-dev-media`, R2 `fxrkn-dev-cv`.
- [ ] Replace placeholder `database_id` in `wrangler.jsonc` with the real one.
- [ ] Apply migrations remotely: `npx wrangler d1 migrations apply fxrkn-dev --remote`.
- [ ] Upload CV to the CV bucket (strip PDF metadata first).
- [ ] Create GitHub read-only token, store with `wrangler secret put`.
- [ ] Measure login CPU time on Cloudflare; tune `ITERATIONS` in `src/lib/auth/password.ts` (<10ms) and regenerate `DUMMY_HASH`.
- [ ] Create admin remotely: `npm run admin:create -- <username> --remote`.
- [ ] Enable Bot Fight Mode + a rate limiting rule (protect Workers 100k/day quota).
- [ ] Worker: redirect `/` by browser language (Accept-Language), fallback `/en/`.
