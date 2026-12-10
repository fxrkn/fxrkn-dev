// Shared crypto helpers for random tokens (sessions, CV links)

// 32 random bytes as base64url: 256 bits, safe in URLs and cookies
export function randomToken(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(32));
	return btoa(String.fromCharCode(...bytes))
		.replaceAll('+', '-')
		.replaceAll('/', '_')
		.replaceAll('=', '');
}

// Tokens are long and random, so a fast hash (SHA-256) is enough here
// (unlike passwords, they can't be guessed)
export async function sha256(text: string): Promise<string> {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
