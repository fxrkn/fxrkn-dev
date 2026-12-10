// PBKDF2-SHA256 password hashing with Web Crypto (see docs/decisions.md #22)
// Stored format: pbkdf2$<iterations>$<salt base64>$<hash base64>

const ITERATIONS = 100_000; // tune later to fit the Workers Free 10ms CPU limit
const SALT_BYTES = 16;
const HASH_BITS = 256;

function toBase64(bytes: Uint8Array): string {
	return btoa(String.fromCharCode(...bytes));
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
	return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
	const key = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(password),
		'PBKDF2',
		false,
		['deriveBits'],
	);
	const bits = await crypto.subtle.deriveBits(
		{ name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
		key,
		HASH_BITS,
	);
	return new Uint8Array(bits);
}

// Hash of a random, unknown password. Login verifies against it when the username
// doesn't exist, so response time doesn't reveal which usernames exist.
// Regenerate if ITERATIONS changes.
export const DUMMY_HASH = 'pbkdf2$100000$zHFxJaOQ5TXqI5DU8q2uWg==$MgwgMfaAxVNlzhH/2LFQcNBcflQiP0i48vv4GW6g4x0=';

export async function hashPassword(password: string): Promise<string> {
	const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
	const hash = await derive(password, salt, ITERATIONS);
	return `pbkdf2$${ITERATIONS}$${toBase64(salt)}$${toBase64(hash)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	try {
		const [scheme, iter, saltB64, hashB64] = stored.split('$');
		const iterations = Number(iter);
		if (scheme !== 'pbkdf2' || !Number.isInteger(iterations) || iterations <= 0) return false;

		const expected = fromBase64(hashB64);
		const actual = await derive(password, fromBase64(saltB64), iterations);
		return constantTimeEqual(actual, expected);
	} catch {
		return false; // malformed stored hash
	}
}

// Compares every byte, never stops early: response time can't reveal
// how many bytes matched (prevents timing attacks)
function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) {
		diff |= a[i] ^ b[i];
	}
	return diff === 0;
}
