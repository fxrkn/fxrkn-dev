import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { SESSION_COOKIE, clearSessionCookie, deleteSession } from '../../lib/auth/session';

// POST only: a GET logout could be triggered by any link or <img> on another site
export const POST: APIRoute = async ({ cookies, redirect }) => {
	const token = cookies.get(SESSION_COOKIE)?.value;
	if (token) await deleteSession(env.DB, token);
	clearSessionCookie(cookies);
	return redirect('/admin/login');
};
