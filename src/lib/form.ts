// Small helpers to read typed values from submitted forms

export function str(form: FormData, name: string): string {
	const value = form.get(name);
	return typeof value === 'string' ? value.trim() : '';
}

// Empty string -> null (for optional columns)
export function optStr(form: FormData, name: string): string | null {
	return str(form, name) || null;
}

export function int(form: FormData, name: string, fallback = 0): number {
	const n = Number.parseInt(str(form, name), 10);
	return Number.isFinite(n) ? n : fallback;
}

// Checkbox: present = 1, absent = 0 (SQLite has no boolean)
export function bool(form: FormData, name: string): number {
	return form.has(name) ? 1 : 0;
}

export function file(form: FormData, name: string): File | null {
	const value = form.get(name);
	return value instanceof File && value.size > 0 ? value : null;
}

// Only http(s): blocks javascript: and data: URLs in links (XSS)
export function isHttpUrl(value: string): boolean {
	try {
		return ['http:', 'https:'].includes(new URL(value).protocol);
	} catch {
		return false;
	}
}

// Link targets for the footer / home buttons: http(s) or mailto: with an address. Blocks javascript:, data:, tel: etc.
export function isSafeLinkUrl(value: string): boolean {
	try {
		const url = new URL(value);
		if (url.protocol === 'mailto:') return url.pathname.trim() !== '';
		return ['http:', 'https:'].includes(url.protocol);
	} catch {
		return false;
	}
}

// D1 throws this when a UNIQUE column (e.g. slug) already has the value
export const isUniqueError = (err: unknown) => String(err).includes('UNIQUE constraint failed');

export const SLUG_PATTERN = '[a-z0-9]+(-[a-z0-9]+)*';
export const isSlug = (s: string) => new RegExp(`^${SLUG_PATTERN}$`).test(s);
