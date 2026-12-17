import { env } from 'cloudflare:workers';
import { isCategory, type ProjectCategory } from './db/content';

export interface Repo {
	name: string;
	description: string | null;
	html_url: string;
	language: string | null;
	stargazers_count: number;
	// License detected by GitHub (SPDX id, e.g. "MIT"), null = none. Public without a license is NOT open source:
	// all rights stay with the author. Older cache entries lack this field (undefined) until the next refresh.
	license?: string | null;
}

export interface RepoSetting {
	name: string;
	is_visible: number;
	sort_order: number;
	category: ProjectCategory | null; // work type, chosen in the admin panel
}

// A visible repo together with its admin settings
export type VisibleRepo = Repo & Pick<RepoSetting, 'category' | 'sort_order'>;

const CACHE_TTL = 60 * 60; // 1 hour
const now = () => Math.floor(Date.now() / 1000);

async function fetchFromGitHub(username: string): Promise<Repo[] | null> {
	const headers: Record<string, string> = {
		Accept: 'application/vnd.github+json',
		'User-Agent': 'personal-site', // GitHub API requires a non-empty User-Agent
	};
	const token = (env as { GITHUB_TOKEN?: string }).GITHUB_TOKEN;
	if (token) headers.Authorization = `Bearer ${token}`;

	try {
		// /users/:name/repos only returns PUBLIC repos
		const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`, {
			headers,
		});
		if (!res.ok) {
			console.warn(`GitHub API error: ${res.status}`);
			return null;
		}
		const all: (Omit<Repo, 'license'> & { license: { spdx_id: string } | null })[] = await res.json();
		// Keep only the fields we use
		return all.map(({ name, description, html_url, language, stargazers_count, license }) => ({
			name, description, html_url, language, stargazers_count, license: license?.spdx_id ?? null,
		}));
	} catch (err) {
		console.warn('GitHub fetch failed', err);
		return null;
	}
}

// All public repos, cached in D1 for an hour. If GitHub fails, the stale cache is used.
// An empty username (Settings page) means "no GitHub": nothing is fetched and the list is empty.
export async function getAllRepos(db: D1Database, username: string, forceRefresh = false): Promise<Repo[]> {
	if (!username) return [];
	const row = await db
		.prepare('SELECT data, fetched_at FROM github_cache WHERE id = 1')
		.first<{ data: string; fetched_at: number }>();

	// The payload is { username, repos }. Older rows (a bare array) or another account's cache count as no cache.
	let cached: { repos: Repo[]; fetched_at: number } | null = null;
	try {
		const payload = row ? JSON.parse(row.data) : null;
		if (payload && !Array.isArray(payload) && payload.username === username && Array.isArray(payload.repos)) {
			cached = { repos: payload.repos, fetched_at: row!.fetched_at };
		}
	} catch {
		// unreadable cache: refetch
	}

	if (cached && !forceRefresh && now() - cached.fetched_at < CACHE_TTL) return cached.repos;

	const fresh = await fetchFromGitHub(username);
	if (!fresh) return cached ? cached.repos : [];

	await db
		.prepare(
			`INSERT INTO github_cache (id, data, fetched_at) VALUES (1, ?, ?)
			 ON CONFLICT(id) DO UPDATE SET data = excluded.data, fetched_at = excluded.fetched_at`,
		)
		.bind(JSON.stringify({ username, repos: fresh }), now())
		.run();
	return fresh;
}

export async function getRepoSettings(db: D1Database): Promise<RepoSetting[]> {
	const { results } = await db.prepare('SELECT * FROM github_repos').all<RepoSetting>();
	// Unknown/old values (e.g. a removed type) count as "no type"
	return results.map((s) => ({ ...s, category: isCategory(s.category) ? s.category : null }));
}

// Repos chosen in the admin panel, in the chosen order, with their type
export async function getVisibleRepos(db: D1Database, username: string): Promise<VisibleRepo[]> {
	if (!username) return [];
	const settings = new Map((await getRepoSettings(db)).filter((s) => s.is_visible).map((s) => [s.name, s]));
	if (settings.size === 0) return [];
	return (await getAllRepos(db, username))
		.filter((r) => settings.has(r.name))
		.map((r) => ({ ...r, category: settings.get(r.name)!.category, sort_order: settings.get(r.name)!.sort_order }))
		.sort((a, b) => a.sort_order - b.sort_order);
}

// Admin project list: show / hide one repo on the site (keeps its type and order)
export async function setRepoVisible(db: D1Database, name: string, visible: boolean): Promise<void> {
	await db
		.prepare(
			`INSERT INTO github_repos (name, is_visible, sort_order) VALUES (?, ?, 0)
			 ON CONFLICT(name) DO UPDATE SET is_visible = excluded.is_visible`,
		)
		.bind(name, visible ? 1 : 0)
		.run();
}

export async function saveRepoSettings(db: D1Database, settings: RepoSetting[]): Promise<void> {
	await db.batch([
		db.prepare('DELETE FROM github_repos'),
		...settings.map((s) =>
			db
				.prepare('INSERT INTO github_repos (name, is_visible, sort_order, category) VALUES (?, ?, ?, ?)')
				.bind(s.name, s.is_visible, s.sort_order, s.category),
		),
	]);
}
