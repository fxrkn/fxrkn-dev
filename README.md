# Personal site template

A personal website on [Astro](https://astro.build) and Cloudflare Workers, with D1 (database) and R2 (files). It has an admin panel, access-controlled CV sharing, a projects and game mods showcase, and a blog behind a flag. Everything specific to the owner (name, links, GitHub username) is edited in the admin panel, so the repo works as a template.

## Features

- English and Turkish pages (`/en/`, `/tr/`).
- Admin panel (`/admin`): projects, posts, site texts, settings, GitHub repo selection, images, CV links.
- CV sharing with per-person expiring links that can be revoked and are logged.
- Projects from GitHub (public repos you choose) and manual projects, with covers and galleries.
- Game mods page, with a Steam Workshop import.
- Blog, hidden until `blogEnabled` is turned on in `src/config/site.ts`.
- Own admin auth: PBKDF2 password hash, sessions, brute-force protection.

## Requirements

- Node.js 22.23.4 or newer
- A Cloudflare account (only needed to deploy; local development simulates D1 and R2)

## Local setup

```sh
npm install
cp .env.example .env            # then set SITE_URL
npx wrangler d1 migrations apply personal-site --local
npm run admin:create -- <username> --local    # prints a generated password once
npm run dev                     # http://localhost:4321
```

Log in at `/admin/login`, then fill in `/admin/settings` (site name, owner name, GitHub username, links). The database name `personal-site` is the one in `wrangler.jsonc`; use yours if you renamed it.

## Deploy

1. Create the database: `npx wrangler d1 create personal-site`, and copy the `database_id` it prints into `wrangler.jsonc`.
2. Create both buckets: `npx wrangler r2 bucket create personal-site-media` and `npx wrangler r2 bucket create personal-site-cv`.
3. Optional secret: `npx wrangler secret put GITHUB_TOKEN` (a read-only GitHub token, only raises the API rate limit). No other secrets are used.
4. Apply the migrations before the first deploy: `npx wrangler d1 migrations apply personal-site --remote`.
5. Build with `SITE_URL` set, then deploy to your domain: `SITE_URL=https://your-domain npm run build`, then `npx wrangler deploy --domain your-domain`. (On Windows PowerShell: `$env:SITE_URL='https://your-domain'; npm run build`.) The domain must be a zone in the same Cloudflare account. The worker has no workers.dev URL (`workers_dev: false`), so the zone's bot and rate limiting rules cannot be skipped.
6. Create the admin on the live database: `npm run admin:create -- <username> --remote`.

If you rename the worker, database or buckets, change the names in `wrangler.jsonc` and in the commands above.

## Project structure

```text
src/pages/       public pages ([lang]/), admin panel (admin/), CV links (cv/), media route
src/lib/         database access (db/), auth, GitHub, Steam import
src/config/      generic fallback values (the live ones are in the admin Settings page)
src/i18n/        site and admin texts
migrations/      D1 schema
scripts/         create-admin.ts
docs/            design and decision notes (Turkish)
```

The notes in `docs/` (architecture, decisions, design, pre-launch checklist) are written in Turkish.
