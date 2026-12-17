// Reads the D1 database name from wrangler.jsonc (JSON with comments and trailing commas).

// Removes // and /* */ comments, then commas before } or ], without touching anything inside strings
// (so "https://..." stays intact).
export function stripJsonc(text: string): string {
	let out = '';
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (c === '"') {
			let j = i + 1;
			while (j < text.length && text[j] !== '"') j += text[j] === '\\' ? 2 : 1;
			out += text.slice(i, j + 1);
			i = j;
		} else if (c === '/' && text[i + 1] === '/') {
			while (i < text.length && text[i] !== '\n') i++;
			out += '\n';
		} else if (c === '/' && text[i + 1] === '*') {
			const end = text.indexOf('*/', i + 2);
			i = end < 0 ? text.length : end + 1;
			out += ' ';
		} else {
			out += c;
		}
	}

	let result = '';
	for (let i = 0; i < out.length; i++) {
		const c = out[i];
		if (c === '"') {
			let j = i + 1;
			while (j < out.length && out[j] !== '"') j += out[j] === '\\' ? 2 : 1;
			result += out.slice(i, j + 1);
			i = j;
		} else if (c === ',' && /^\s*[}\]]/.test(out.slice(i + 1))) {
			// trailing comma: drop it
		} else {
			result += c;
		}
	}
	return result;
}

// database_name of the d1_databases entry whose binding is "DB". Throws an Error with a readable message.
export function dbNameFromConfig(text: string): string {
	let config: { d1_databases?: { binding?: string; database_name?: string }[] };
	try {
		config = JSON.parse(stripJsonc(text));
	} catch {
		throw new Error('wrangler.jsonc could not be parsed.');
	}
	const entry = config.d1_databases?.find((d) => d.binding === 'DB');
	if (!entry?.database_name) throw new Error('wrangler.jsonc has no d1_databases entry with binding "DB".');
	return entry.database_name;
}
