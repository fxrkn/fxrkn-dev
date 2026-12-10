// Per-person CV links. Only the token's hash is stored; the link is shown once on creation.
import { randomToken, sha256 } from '../crypto';

export const CV_KEY = 'cv.pdf'; // single object in the CV bucket
export const MAX_CV_BYTES = 10 * 1024 * 1024; // 10 MB

export interface CvLink {
	id: number;
	label: string;
	expires_at: number;
	revoked_at: number | null;
	created_at: number;
	open_count: number;
	last_opened: number | null;
}

export interface CvAccess {
	label: string;
	accessed_at: number;
}

const now = () => Math.floor(Date.now() / 1000);

export async function createCvLink(db: D1Database, label: string, days: number): Promise<string> {
	const token = randomToken();
	await db
		.prepare('INSERT INTO cv_links (token_hash, label, expires_at) VALUES (?, ?, ?)')
		.bind(await sha256(token), label, now() + days * 86400)
		.run();
	return token;
}

export async function listCvLinks(db: D1Database): Promise<CvLink[]> {
	const { results } = await db
		.prepare(
			`SELECT cv_links.id, label, expires_at, revoked_at, created_at,
			        COUNT(cv_access_log.id) AS open_count, MAX(cv_access_log.accessed_at) AS last_opened
			 FROM cv_links LEFT JOIN cv_access_log ON cv_access_log.link_id = cv_links.id
			 GROUP BY cv_links.id ORDER BY cv_links.id DESC`,
		)
		.all<CvLink>();
	return results;
}

export async function recentCvAccess(db: D1Database, limit = 50): Promise<CvAccess[]> {
	const { results } = await db
		.prepare(
			`SELECT cv_links.label, cv_access_log.accessed_at FROM cv_access_log
			 JOIN cv_links ON cv_links.id = cv_access_log.link_id
			 ORDER BY cv_access_log.id DESC LIMIT ?`,
		)
		.bind(limit)
		.all<CvAccess>();
	return results;
}

export async function revokeCvLink(db: D1Database, id: number): Promise<void> {
	await db.prepare('UPDATE cv_links SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL').bind(now(), id).run();
}

// Returns the link id if the token is valid (exists, not expired, not revoked), and logs the access
export async function useCvToken(db: D1Database, token: string): Promise<number | null> {
	const link = await db
		.prepare('SELECT id FROM cv_links WHERE token_hash = ? AND expires_at > ? AND revoked_at IS NULL')
		.bind(await sha256(token), now())
		.first<{ id: number }>();
	if (!link) return null;
	await db.prepare('INSERT INTO cv_access_log (link_id) VALUES (?)').bind(link.id).run();
	return link.id;
}

export function cvLinkStatus(link: CvLink): 'active' | 'expired' | 'revoked' {
	if (link.revoked_at) return 'revoked';
	return link.expires_at <= now() ? 'expired' : 'active';
}
