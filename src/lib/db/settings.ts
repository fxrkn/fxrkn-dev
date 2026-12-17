// Data access for site settings (single-language key/value, see migrations/0007).
import { github as githubConfig } from '../../config/github';
import { site as siteConfig } from '../../config/site';
import { isHttpUrl } from '../form';

export const SETTING_KEYS = ['site.name', 'site.owner', 'github.username', 'links', 'mod_profiles'] as const;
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
}

const LABEL_MAX = 30;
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

// Stored values with fallbacks from src/config (a missing or broken row never breaks the site)
export async function getSettings(db: D1Database): Promise<SiteSettings> {
	const { results } = await db.prepare('SELECT key, value FROM site_settings').all<{ key: string; value: string }>();
	const m = new Map(results.map((r) => [r.key, r.value]));

	const links = parseJson<unknown>(m.get('links'), null);
	const mods = parseJson<unknown>(m.get('mod_profiles'), null);

	return {
		name: m.get('site.name') || siteConfig.name,
		owner: m.get('site.owner') || siteConfig.owner,
		// Missing row -> config default. An empty stored value is a real choice (no GitHub, no links) and is kept.
		githubUsername: m.get('github.username') ?? githubConfig.username,
		links: Array.isArray(links)
			? links.filter((l): l is SiteLink => typeof l?.label === 'string' && typeof l?.href === 'string' && isHttpUrl(l.href))
			: siteConfig.links,
		modProfiles: Array.isArray(mods)
			? mods.filter((u): u is string => typeof u === 'string' && isHttpUrl(u))
			: siteConfig.modProfiles,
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
}

// ---------- Textarea parsing (one item per line). Returns an error key on invalid input. ----------

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: 'label' | 'url' };

const lines = (text: string) =>
	text
		.split(/\r?\n/)
		.map((l) => l.trim())
		.filter(Boolean);

// "Label | https://url" per line
export function parseLinks(text: string): ParseResult<SiteLink[]> {
	const out: SiteLink[] = [];
	for (const line of lines(text)) {
		const i = line.indexOf('|');
		const label = (i < 0 ? '' : line.slice(0, i)).trim();
		const href = (i < 0 ? line : line.slice(i + 1)).trim();
		if (!label || label.length > LABEL_MAX) return { ok: false, error: 'label' };
		if (!isHttpUrl(href)) return { ok: false, error: 'url' };
		out.push({ label, href });
	}
	return { ok: true, value: out };
}

// One URL per line
export function parseUrls(text: string): ParseResult<string[]> {
	const out = lines(text);
	return out.every(isHttpUrl) ? { ok: true, value: out } : { ok: false, error: 'url' };
}

export const linksToText = (links: SiteLink[]) => links.map((l) => `${l.label} | ${l.href}`).join('\n');
