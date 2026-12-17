// Creates the admin user, or resets its password if it already exists.
// Usage: npm run admin:create -- <username> --local|--remote
//
// The password is generated here (long + random) and printed ONCE.
// Save it in your password manager. It is never passed as a CLI argument,
// so it doesn't end up in shell history.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { hashPassword } from '../src/lib/auth/password.ts';

const [username, target] = process.argv.slice(2);

if (!username || !/^[a-z0-9_-]{3,32}$/.test(username)) {
	console.error('Username: 3-32 chars, a-z 0-9 _ -');
	process.exit(1);
}
if (target !== '--local' && target !== '--remote') {
	console.error('Specify --local or --remote');
	process.exit(1);
}

// 24 random chars. Rejection sampling avoids modulo bias.
function generatePassword(length = 24): string {
	const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	const limit = 256 - (256 % alphabet.length);
	let out = '';
	while (out.length < length) {
		for (const byte of crypto.getRandomValues(new Uint8Array(length))) {
			if (byte < limit && out.length < length) out += alphabet[byte % alphabet.length];
		}
	}
	return out;
}

const password = generatePassword();
const hash = await hashPassword(password);

// Username is validated above and the hash is base64 + '$', so no quoting issues.
// On reset, all existing sessions of this admin are deleted.
const sql = `
INSERT INTO admins (username, password_hash) VALUES ('${username}', '${hash}')
	ON CONFLICT(username) DO UPDATE SET password_hash = excluded.password_hash;
DELETE FROM sessions WHERE admin_id = (SELECT id FROM admins WHERE username = '${username}');
`;

// SQL goes through a temp file instead of the command line
const dir = mkdtempSync(join(tmpdir(), 'site-'));
const file = join(dir, 'admin.sql');
writeFileSync(file, sql);

// D1 database name comes from wrangler.jsonc (JSONC: // comments are stripped, but never inside strings like URLs)
const config = readFileSync('wrangler.jsonc', 'utf8').replace(/("(?:[^"\\]|\\.)*")|\/\/[^\n]*/g, (_match, str) => str ?? '');
const dbName = /"database_name"\s*:\s*"([^"]+)"/.exec(config)?.[1];
if (!dbName) {
	console.error('No d1_databases database_name found in wrangler.jsonc');
	process.exit(1);
}

// Run wrangler's JS directly with node: no shell, so arguments are never interpreted
const wrangler = join('node_modules', 'wrangler', 'bin', 'wrangler.js');
const result = spawnSync(process.execPath, [wrangler, 'd1', 'execute', dbName, target, '--file', file], {
	stdio: 'inherit',
});
rmSync(dir, { recursive: true, force: true });

if (result.status !== 0) {
	console.error('Failed to write admin to D1.');
	process.exit(1);
}

console.log(`\nAdmin "${username}" saved (${target.slice(2)}).`);
console.log(`Password (shown once, save it now): ${password}\n`);
