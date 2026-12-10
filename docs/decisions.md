# Decisions Log

Finalized project decisions. Suggestions are not recorded here until approved.

| # | Date | Stage | Decision | Notes |
|---|------|-------|----------|-------|
| 1 | 2026-12-07 | General | Site will be published at `fxrkn.dev` | Provided by owner |
| 2 | 2026-12-07 | Tech | Framework: Astro + React + TypeScript | Owner wants to learn Astro and React |
| 3 | 2026-12-07 | Tech | Hosting/platform: Cloudflare | Free tier has no commercial-use restriction (possible future freelance) |
| 4 | 2026-12-07 | General | Purpose: portfolio, no commercial use for now | Freelance possible later |
| 5 | 2026-12-07 | Scope | Blog, analytics: postponed (i18n moved in, see #13) | Decide later; must not block architecture |
| 6 | 2026-12-07 | Tech | CV access: per-person expiring links (revocable, access logged) | Request form may be added later on top of this |
| 7 | 2026-12-07 | Tech | GitHub data: fetched at build time, daily auto rebuild, repo allowlist | |
| 8 | 2026-12-07 | Tech | ~~Project content: Markdown in repo~~ → superseded by #14 | |
| 9 | 2026-12-07 | Tech | Styling: Tailwind CSS | |
| 10 | 2026-12-07 | Tech | CV links created via local CLI command (no admin page) | |
| 11 | 2026-12-07 | Process | Infra setup (DNS, Cloudflare, R2, tokens) deferred to pre-launch | See pre-launch.md |
| 12 | 2026-12-07 | Architecture | Architecture approved (static Astro + single Worker for /cv, D1 for links) | See architecture.md |
| 13 | 2026-12-07 | Tech | i18n: EN + TR, both prefixed (`/en/`, `/tr/`). `/` → browser-language redirect (Worker, later; until then redirects to `/en/`) | UI strings in `src/i18n/ui.ts`, no hardcoded text |
| 14 | 2026-12-07 | Architecture | Own admin panel; content (projects, posts, shown repos) stored in D1 | Portfolio piece + learning. Supersedes #8 |
| 15 | 2026-12-07 | Architecture | Astro server mode (Cloudflare adapter); pages rendered by Worker, changes live instantly | Per-page `prerender = true` if quota becomes an issue. Workers Free: 100k req/day |
| 16 | 2026-12-07 | Architecture | Cloudflare only for production, no VDS | Only cost: domain |
| 17 | 2026-12-07 | Architecture | Admin auth: own implementation (no Cloudflare Access) | Learning priority. Access can be added later in front of `/admin` without code changes |
| 18 | 2026-12-07 | Architecture | Images stored in R2, uploaded via admin | |
| 20 | 2026-12-07 | Architecture | D1 schema approved (`migrations/0001_init.sql`) | |
| 21 | 2026-12-07 | General | License (if open-sourced): GPL-3.0 | Owner aware GPL allows commercial use and its copyleft isn't triggered by running as a website (AGPL would be) |
| 22 | 2026-12-07 | Security | Password hashing: PBKDF2-SHA256 (Web Crypto), iterations tuned to fit Workers Free 10ms CPU; iteration count stored in hash; admin password = long random (password manager) | OWASP suggests 600k; compensated by high-entropy password. Can raise on paid plan |
| 23 | 2026-12-07 | Security | *(Claude's choice)* Sessions: 12h, random 256-bit token, only SHA-256 hash stored; cookie HttpOnly + SameSite=Strict + Path=/admin, Secure in production | Revisable |
| 24 | 2026-12-07 | Security | *(Claude's choice)* CSRF: Astro `checkOrigin` (default on) + SameSite=Strict cookie. Logout is POST-only | Revisable |
| 25 | 2026-12-07 | Security | *(Claude's choice)* Brute force: 5 failed logins per IP / 15 min → 429. Same error for unknown user and wrong password; dummy hash keeps timing equal | Revisable |
| 26 | 2026-12-07 | Security | *(Claude's choice)* Uploads: images PNG/JPEG/WebP/GIF/AVIF ≤5 MB (no SVG: can carry JS), random UUID keys; CV PDF ≤10 MB; CV links 1–90 days | Revisable |
| 27 | 2026-12-07 | Tech | *(Claude's choice)* Project/post bodies rendered as plain text (escaped). Markdown later, needs HTML sanitizing | Revisable |
| 28 | 2026-12-07 | Tech | *(Claude's choice)* GitHub repo list cached in D1 for 1h; stale cache used if GitHub fails | Revisable |
| 29 | 2026-12-07 | Tech | *(Claude's choice)* Astro i18n routing `manual` (built-in mode 404s `/admin`, `/cv`); `imageService: passthrough` (no paid Cloudflare Images) | |
| 30 | 2026-12-07 | Tech | *(Claude's choice)* Admin UI Turkish only; texts in `src/i18n/admin.ts` | Revisable |
| 31 | 2026-12-07 | UI/UX | Design: version 3 "mixed" (blue = structure, orange = action, both themes), medium toon, Flash-portal feel | Owner picked from demo. See design.md |
| 32 | 2026-12-07 | Tech | *(Claude's choice)* Projects get `category` (fixed key list) and `is_featured`; profile data in site texts `profile.*`; fonts self-hosted via @fontsource | Revisable. Migration 0003 |
| 33 | 2026-12-10 | UI/UX | Design v4 (plain, editorial) kept as temporary design; content first, final design later | Supersedes #31. See design.md |
| 34 | 2026-12-10 | Architecture | Images: projects and posts get a selectable cover + gallery (`media.post_id`, `is_cover`, `sort_order`); covers shown in lists. Inline images come later with Markdown | Migration 0004 |
| 19 | 2026-12-07 | Scope | Blog: infrastructure (DB table) now, public section hidden until 2-3 posts are ready | Posts may be single-language. Supersedes blog part of #5 |
