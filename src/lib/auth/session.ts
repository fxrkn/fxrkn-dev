import type { AstroCookies } from 'astro';
import { randomToken, sha256 } from '../crypto';

export const SESSION_COOKIE = 'session';
const SESSION_TTL = 60 * 60 * 12; // 12 hours

export interface Admin {
	id: number;
	username: string;
}

const now = () => Math.floor(Date.now() / 1000);

// Only the hash is stored: a leaked database can't be used to hijack sessions
export async function createSession(db: D1Database, adminId: number): Promise<string> {
	const token = randomToken();
	await db
		.prepare('INSERT INTO sessions (id_hash, admin_id, expires_at) VALUES (?, ?, ?)')
		.bind(await sha256(token), adminId, now() + SESSION_TTL)
		.run();
	return token;
}

export async function validateSession(db: D1Database, token: string): Promise<Admin | null> {
	return db
		.prepare(
			`SELECT admins.id, admins.username FROM sessions
			 JOIN admins ON admins.id = sessions.admin_id
			 WHERE sessions.id_hash = ? AND sessions.expires_at > ?`,
		)
		.bind(await sha256(token), now())
		.first<Admin>();
}

export async function deleteSession(db: D1Database, token: string): Promise<void> {
	await db.prepare('DELETE FROM sessions WHERE id_hash = ?').bind(await sha256(token)).run();
	await db.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now()).run();
}

export function setSessionCookie(cookies: AstroCookies, token: string): void {
	cookies.set(SESSION_COOKIE, token, {
		httpOnly: true, // not readable from JavaScript (XSS can't steal it)
		secure: import.meta.env.PROD, // HTTPS only in production (localhost is http)
		sameSite: 'strict', // never sent on cross-site requests (CSRF)
		path: '/admin',
		maxAge: SESSION_TTL,
	});
}

export function clearSessionCookie(cookies: AstroCookies): void {
	cookies.delete(SESSION_COOKIE, { path: '/admin' });
}
