import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { getSettings } from './lib/db/settings';
import { SESSION_COOKIE, validateSession } from './lib/auth/session';

const PUBLIC_ADMIN_PATHS = ['/admin/login', '/admin/login/'];

// Canonical host from SITE_URL (build time). www.<host> redirects to <host> with the same path,
// so the site has one address. No SITE_URL (local dev) = no redirect.
const siteHost = import.meta.env.SITE ? new URL(import.meta.env.SITE).host : null;

export const onRequest = defineMiddleware(async (context, next) => {
	const { pathname } = context.url;

	if (siteHost && context.url.host === `www.${siteHost}`) {
		const target = new URL(context.url.pathname + context.url.search, `https://${siteHost}`);
		return new Response(null, { status: 301, headers: { Location: target.href } });
	}

	// Lazy and memoized: costs nothing unless a page asks, and queries D1 at most once per request
	let settings: ReturnType<typeof getSettings> | undefined;
	context.locals.getSettings = () => (settings ??= getSettings(env.DB));

	// Exactly /admin or below /admin/ (so /administrator is an ordinary path)
	if (pathname !== '/admin' && !pathname.startsWith('/admin/')) return next();

	if (!PUBLIC_ADMIN_PATHS.includes(pathname)) {
		const token = context.cookies.get(SESSION_COOKIE)?.value;
		const admin = token ? await validateSession(env.DB, token) : null;
		if (!admin) return context.redirect('/admin/login');
		context.locals.admin = admin;
	}

	// Copy: some responses (e.g. redirects) have immutable headers
	const original = await next();
	const response = new Response(original.body, original);
	// Admin pages: never cached, never indexed, never framed (clickjacking)
	response.headers.set('Cache-Control', 'no-store');
	response.headers.set('X-Robots-Tag', 'noindex');
	response.headers.set('X-Frame-Options', 'DENY');
	return response;
});
