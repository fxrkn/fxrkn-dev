// Data access for site settings (single-language key/value, see migrations/0007).
import { github as githubConfig } from '../../config/github';
import { site as siteConfig } from '../../config/site';
import { isHttpUrl, isSafeLinkUrl } from '../form';

// avatar.version / favicon.version: set (to the upload time) when a custom image is uploaded, empty when none.
// The file itself is in R2 (see src/lib/site-images.ts); the version only changes the image URLs (cache busting).
export const SETTING_KEYS = ['site.name', 'site.owner', 'github.username', 'links', 'mod_profiles', 'avatar.version', 'favicon.version'] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

export interface SiteLink {
	label: string;
	href: string;
}

export interface SiteSettings {
	name: string;
	owner: string;
	githubUsername: string;
	links: SiteLink[];
	modProfiles: string[];
	avatarVersion: string; // '' = no uploaded avatar (the GitHub avatar is used)
	faviconVersion: string; // '' = no uploaded favicon (the avatar is used)
}

const LABEL_MAX = 30;
export const MAX_ITEMS = 10; // links, and mod profiles
export const URL_MAX = 2048;
const GITHUB_USER = /^[a-z0-9]+(-[a-z0-9]+)*$/i; // alnum, single hyphens, no leading/trailing hyphen

export const isGithubUsername = (s: string) => s.length <= 39 && GITHUB_USER.test(s);

function parseJson<T>(raw: string | undefined, fallback: T): T {
	if (raw === undefined) return fallback;
	try {
		return JSON.parse(raw) as T;
	} catch {
		return fallback;
	}
}

const defaults = (): SiteSettings => ({
	name: siteConfig.name,
	owner: siteConfig.owner,
	githubUsername: githubConfig.username,
	links: siteConfig.links,
	modProfiles: siteConfig.modProfiles,
	avatarVersion: '',
	faviconVersion: '',
});

// In-isolate cache (60 s). Saving settings clears it in the isolate that handled the save only;
// other isolates may keep serving the old values for up to 60 s. A failed read is never cached.
const CACHE_MS = 60_000;
let cache: { value: SiteSettings; expires: number } | null = null;

export function invalidateSettingsCache(): void {
	cache = null;
}

// Stored values, with src/config values for rows that are missing or broken.
// Never throws: if the query itself fails (e.g. the table does not exist yet), the config defaults are returned
// (and the next call tries again). `fresh` skips the cache (used when saving).
export async function getSettings(db: D1Database, { fresh = false } = {}): Promise<SiteSettings> {
	if (!fresh && cache && cache.expires > Date.now()) return cache.value;

	let m: Map<string, string>;
	try {
		const { results } = await db.prepare('SELECT key, value FROM site_settings').all<{ key: string; value: string }>();
		m = new Map(results.map((r) => [r.key, r.value]));
	} catch (err) {
		console.error('getSettings: could not read site_settings, using config defaults', err);
		return defaults();
	}
	const value = parse(m);
	cache = { value, expires: Date.now() + CACHE_MS };
	return value;
}

function parse(m: Map<string, string>): SiteSettings {
	const links = parseJson<unknown>(m.get('links'), null);
	const mods = parseJson<unknown>(m.get('mod_profiles'), null);

	return {
		name: m.get('site.name') || siteConfig.name,
		owner: m.get('site.owner') || siteConfig.owner,
		// Missing row -> config default. An empty stored value is a real choice (no GitHub, no links) and is kept.
		githubUsername: m.get('github.username') ?? githubConfig.username,
		links: Array.isArray(links)
			? links.filter((l): l is SiteLink => typeof l?.label === 'string' && typeof l?.href === 'string' && isSafeLinkUrl(l.href))
			: siteConfig.links,
		modProfiles: Array.isArray(mods)
			? mods.filter((u): u is string => typeof u === 'string' && isHttpUrl(u))
			: siteConfig.modProfiles,
		avatarVersion: m.get('avatar.version') ?? '',
		faviconVersion: m.get('favicon.version') ?? '',
	};
}

const UPSERT = `INSERT INTO site_settings (key, value) VALUES (?, ?)
	 ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = unixepoch()`;

export async function saveSetting(db: D1Database, key: SettingKey, value: string): Promise<void> {
	await db.prepare(UPSERT).bind(key, value).run();
}

// Several settings in one atomic batch (all saved or none)
// `extra` statements join the same batch (e.g. invalidating a cache that depends on a setting)
export async function saveSettings(
	db: D1Database,
	entries: Partial<Record<SettingKey, string>>,
	extra: D1PreparedStatement[] = [],
): Promise<void> {
	await db.batch([...Object.entries(entries).map(([key, value]) => db.prepare(UPSERT).bind(key, value)), ...extra]);
	invalidateSettingsCache();
}

// ---------- Textarea parsing (one item per line). Returns an error key on invalid input. ----------

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: 'label' | 'url' | 'count' };

const lines = (text: string) =>
	text
		.split(/\r?\n/)
		.map((l) => l.trim())
		.filter(Boolean);

// "Label | https://url" per line
export function parseLinks(text: string): ParseResult<SiteLink[]> {
	const out: SiteLink[] = [];
	const all = lines(text);
	if (all.length > MAX_ITEMS) return { ok: false, error: 'count' };
	for (const line of all) {
		const i = line.indexOf('|');
		const label = (i < 0 ? '' : line.slice(0, i)).trim();
		const href = (i < 0 ? line : line.slice(i + 1)).trim();
		if (!label || label.length > LABEL_MAX) return { ok: false, error: 'label' };
		if (href.length > URL_MAX || !isSafeLinkUrl(href)) return { ok: false, error: 'url' };
		out.push({ label, href });
	}
	return { ok: true, value: out };
}

// One URL per line
export function parseUrls(text: string): ParseResult<string[]> {
	const out = lines(text);
	if (out.length > MAX_ITEMS) return { ok: false, error: 'count' };
	return out.every((u) => u.length <= URL_MAX && isHttpUrl(u)) ? { ok: true, value: out } : { ok: false, error: 'url' };
}

export const linksToText = (links: SiteLink[]) => links.map((l) => `${l.label} | ${l.href}`).join('\n');
