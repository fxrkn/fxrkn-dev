// Favicon: dark rounded square, the first letter of the site name, and an orange dot.

const escapeXml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// First letter or digit of the name, lowercase. Falls back to "s" when the name has none.
export function faviconLetter(name: string): string {
	const m = /[\p{L}\p{N}]/u.exec(name);
	return m ? m[0].toLowerCase() : 's';
}

// The "f" is the original hand-drawn path, so the original site's icon is unchanged. Other letters are text.
const F_PATH =
	'<path d="M19.5 8.5h-1.75A3.75 3.75 0 0 0 14 12.25V24M10.5 14.5h8" fill="none" stroke="#fafaf9" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />';

export function renderFavicon(name: string): string {
	const letter = faviconLetter(name);
	const glyph =
		letter === 'f'
			? F_PATH
			: `<text x="14" y="23.5" text-anchor="middle" font-family="'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace" font-size="20" font-weight="600" fill="#fafaf9">${escapeXml(letter)}</text>`;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
	<rect width="32" height="32" rx="7" fill="#1c1917" />
	${glyph}
	<circle cx="22.5" cy="23" r="2" fill="#fb923c" />
</svg>
`;
}
