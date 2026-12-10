import { env } from 'cloudflare:workers';
import { github } from '../config/github';

export interface Repo {
	name: string;
	description: string | null;
	html_url: string;
	language: string | null;
	stargazers_count: number;
}

export interface RepoSetting {
	name: string;
	is_visible: number;
	sort_order: number;
}

const CACHE_TTL = 60 * 60; // 1 hour
const now = () => Math.floor(Date.now() / 1000);

async function fetchFromGitHub(): Promise<Repo[] | null> {
	const headers: Record<string, string> = {
		Accept: 'application/vnd.github+json',
		'User-Agent': 'fxrkn.dev', // GitHub API requires a User-Agent
	};
	const token = (env as { GITHUB_TOKEN?: string }).GITHUB_TOKEN;
	if (token) headers.Authorization = `Bearer ${token}`;

	try {
		// /users/:name/repos only returns PUBLIC repos
		const res = await fetch(`https://api.github.com/users/${github.username}/repos?per_page=100`, {
			headers,
		});
		if (!res.ok) {
			console.warn(`GitHub API error: ${res.status}`);
			return null;
		}
		const all: Repo[] = await res.json();
		// Keep only the fields we use
		return all.map(({ name, description, html_url, language, stargazers_count }) => ({
			name, description, html_url, language, stargazers_count,
		}));
	} catch (err) {
		console.warn('GitHub fetch failed', err);
		return null;
	}
}

// All public repos, cached in D1 for an hour. If GitHub fails, the stale cache is used.
export async function getAllRepos(db: D1Database, forceRefresh = false): Promise<Repo[]> {
	const cached = await db
		.prepare('SELECT data, fetched_at FROM github_cache WHERE id = 1')
		.first<{ data: string; fetched_at: number }>();

	if (cached && !forceRefresh && now() - cached.fetched_at < CACHE_TTL) {
		return JSON.parse(cached.data);
	}

	const fresh = await fetchFromGitHub();
	if (!fresh) return cached ? JSON.parse(cached.data) : [];

	await db
		.prepare(
			`INSERT INTO github_cache (id, data, fetched_at) VALUES (1, ?, ?)
			 ON CONFLICT(id) DO UPDATE SET data = excluded.data, fetched_at = excluded.fetched_at`,
		)
		.bind(JSON.stringify(fresh), now())
		.run();
	return fresh;
}

export async function getRepoSettings(db: D1Database): Promise<RepoSetting[]> {
	const { results } = await db.prepare('SELECT * FROM github_repos').all<RepoSetting>();
	return results;
}

// Repos chosen in the admin panel, in the chosen order
export async function getVisibleRepos(db: D1Database): Promise<Repo[]> {
	const settings = (await getRepoSettings(db)).filter((s) => s.is_visible);
	if (settings.length === 0) return [];
	const order = new Map(settings.map((s) => [s.name, s.sort_order]));
	return (await getAllRepos(db))
		.filter((r) => order.has(r.name))
		.sort((a, b) => order.get(a.name)! - order.get(b.name)!);
}

export async function saveRepoSettings(db: D1Database, settings: RepoSetting[]): Promise<void> {
	await db.batch([
		db.prepare('DELETE FROM github_repos'),
		...settings.map((s) =>
			db
				.prepare('INSERT INTO github_repos (name, is_visible, sort_order) VALUES (?, ?, ?)')
				.bind(s.name, s.is_visible, s.sort_order),
		),
	]);
}
