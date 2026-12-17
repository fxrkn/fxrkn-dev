import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { getSettings } from './lib/db/settings';
import { SESSION_COOKIE, validateSession } from './lib/auth/session';

const PUBLIC_ADMIN_PATHS = ['/admin/login', '/admin/login/'];

export const onRequest = defineMiddleware(async (context, next) => {
	const { pathname } = context.url;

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
