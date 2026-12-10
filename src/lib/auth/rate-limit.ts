// Brute-force protection: max failed logins per IP in a time window
const MAX_FAILURES = 5;
const WINDOW = 60 * 15; // 15 minutes

const now = () => Math.floor(Date.now() / 1000);

export async function isBlocked(db: D1Database, ip: string): Promise<boolean> {
	const row = await db
		.prepare('SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ? AND attempted_at > ?')
		.bind(ip, now() - WINDOW)
		.first<{ n: number }>();
	return (row?.n ?? 0) >= MAX_FAILURES;
}

export async function recordFailure(db: D1Database, ip: string): Promise<void> {
	await db.prepare('INSERT INTO login_attempts (ip) VALUES (?)').bind(ip).run();
	await db.prepare('DELETE FROM login_attempts WHERE attempted_at <= ?').bind(now() - WINDOW).run();
}

export async function clearFailures(db: D1Database, ip: string): Promise<void> {
	await db.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run();
}

// Cloudflare sets CF-Connecting-IP to the real client IP; it can't be spoofed through Cloudflare
export function clientIp(request: Request, fallback: string): string {
	return request.headers.get('CF-Connecting-IP') ?? fallback;
}
