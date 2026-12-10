// Data access for projects, posts and site texts.
// Every query uses prepare().bind(): values never become part of the SQL text (no SQL injection).
import type { Lang } from '../../i18n/ui';

const now = () => Math.floor(Date.now() / 1000);

// Picks the column for the current language, e.g. localized(project, 'title', 'tr') -> project.title_tr
export function localized<T extends object>(row: T, field: string, lang: Lang): string | null {
	return (row as Record<string, string | null>)[`${field}_${lang}`] ?? null;
}

// ---------- Projects ----------

export interface Project {
	id: number;
	slug: string;
	title_en: string;
	title_tr: string;
	summary_en: string;
	summary_tr: string;
	body_en: string | null;
	body_tr: string | null;
	stack: string; // JSON array
	url: string | null;
	source_url: string | null; // set = open source (badge + "Source code" link)
	category: ProjectCategory | null;
	is_featured: number; // shown as "currently working on" on the home page
	is_published: number;
	sort_order: number;
}

export type ProjectInput = Omit<Project, 'id'>;

// Work types, in display order. Labels live in src/i18n/ui.ts:
// `category.<key>` (one item, e.g. "Tool") and `categories.<key>` (shelf/tab, e.g. "Tools")
export const PROJECT_CATEGORIES = ['web', 'tools', 'library', 'mod', 'other'] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export function isCategory(value: string | null | undefined): value is ProjectCategory {
	return PROJECT_CATEGORIES.includes(value as ProjectCategory);
}

export function parseStack(project: Pick<Project, 'stack'>): string[] {
	try {
		const value = JSON.parse(project.stack);
		return Array.isArray(value) ? value.map(String) : [];
	} catch {
		return [];
	}
}

export async function listProjects(db: D1Database, publishedOnly: boolean): Promise<Project[]> {
	const where = publishedOnly ? 'WHERE is_published = 1' : '';
	const { results } = await db
		.prepare(`SELECT * FROM projects ${where} ORDER BY sort_order, id DESC`)
		.all<Project>();
	return results;
}

export function getProject(db: D1Database, id: number) {
	return db.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<Project>();
}

// Admin list: one-click publish / unpublish
export async function setProjectPublished(db: D1Database, id: number, published: boolean): Promise<void> {
	await db
		.prepare('UPDATE projects SET is_published = ?, updated_at = ? WHERE id = ?')
		.bind(published ? 1 : 0, now(), id)
		.run();
}

// Admin dashboard numbers
export async function contentCounts(db: D1Database) {
	const row = await db
		.prepare(
			`SELECT
				(SELECT COUNT(*) FROM projects WHERE is_published = 1 AND (category IS NULL OR category != 'mod')) AS projects,
				(SELECT COUNT(*) FROM projects WHERE is_published = 1 AND category = 'mod') AS mods,
				(SELECT COUNT(*) FROM projects WHERE is_published = 0) AS drafts,
				(SELECT COUNT(*) FROM github_repos WHERE is_visible = 1) AS repos,
				(SELECT COUNT(*) FROM posts) AS posts,
				(SELECT COUNT(*) FROM media) AS media`,
		)
		.first<{ projects: number; mods: number; drafts: number; repos: number; posts: number; media: number }>();
	return row!;
}

// Used by the Steam import to skip items that were already added
export async function projectUrlExists(db: D1Database, url: string): Promise<boolean> {
	return (await db.prepare('SELECT 1 FROM projects WHERE url = ?').bind(url).first()) !== null;
}

export async function slugExists(db: D1Database, slug: string): Promise<boolean> {
	return (await db.prepare('SELECT 1 FROM projects WHERE slug = ?').bind(slug).first()) !== null;
}

export function getPublishedProject(db: D1Database, slug: string) {
	return db
		.prepare('SELECT * FROM projects WHERE slug = ? AND is_published = 1')
		.bind(slug)
		.first<Project>();
}

export async function saveProject(db: D1Database, id: number | null, p: ProjectInput): Promise<number> {
	const values = [
		p.slug, p.title_en, p.title_tr, p.summary_en, p.summary_tr, p.body_en, p.body_tr,
		p.stack, p.url, p.source_url, p.category, p.is_featured, p.is_published, p.sort_order,
	];
	if (id === null) {
		const row = await db
			.prepare(
				`INSERT INTO projects (slug, title_en, title_tr, summary_en, summary_tr, body_en, body_tr,
				 stack, url, source_url, category, is_featured, is_published, sort_order)
				 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
			)
			.bind(...values)
			.first<{ id: number }>();
		return row!.id;
	}
	await db
		.prepare(
			`UPDATE projects SET slug = ?, title_en = ?, title_tr = ?, summary_en = ?, summary_tr = ?,
			 body_en = ?, body_tr = ?, stack = ?, url = ?, source_url = ?, category = ?, is_featured = ?, is_published = ?,
			 sort_order = ?, updated_at = ?
			 WHERE id = ?`,
		)
		.bind(...values, now(), id)
		.run();
	return id;
}

export async function deleteProject(db: D1Database, id: number): Promise<void> {
	await db.prepare('DELETE FROM projects WHERE id = ?').bind(id).run();
}

// ---------- Posts (blog) ----------

export interface Post {
	id: number;
	slug: string;
	title_en: string | null;
	title_tr: string | null;
	summary_en: string | null;
	summary_tr: string | null;
	body_en: string | null;
	body_tr: string | null;
	is_published: number;
	published_at: number | null;
}

export type PostInput = Omit<Post, 'id' | 'published_at'>;

export async function listPosts(db: D1Database): Promise<Post[]> {
	const { results } = await db.prepare('SELECT * FROM posts ORDER BY id DESC').all<Post>();
	return results;
}

// Only posts that are published AND written in this language
export async function listPublishedPosts(db: D1Database, lang: Lang): Promise<Post[]> {
	const { results } = await db
		.prepare(
			`SELECT * FROM posts WHERE is_published = 1 AND title_${lang} IS NOT NULL
			 ORDER BY published_at DESC`,
		)
		.all<Post>();
	return results;
}

export function getPost(db: D1Database, id: number) {
	return db.prepare('SELECT * FROM posts WHERE id = ?').bind(id).first<Post>();
}

export function getPublishedPost(db: D1Database, slug: string, lang: Lang) {
	return db
		.prepare(`SELECT * FROM posts WHERE slug = ? AND is_published = 1 AND title_${lang} IS NOT NULL`)
		.bind(slug)
		.first<Post>();
}

export async function savePost(db: D1Database, id: number | null, p: PostInput): Promise<number> {
	const values = [
		p.slug, p.title_en, p.title_tr, p.summary_en, p.summary_tr, p.body_en, p.body_tr, p.is_published,
	];
	// published_at is set the first time a post is published, and kept afterwards
	const publishedAt = p.is_published ? now() : null;
	if (id === null) {
		const row = await db
			.prepare(
				`INSERT INTO posts (slug, title_en, title_tr, summary_en, summary_tr, body_en, body_tr,
				 is_published, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
			)
			.bind(...values, publishedAt)
			.first<{ id: number }>();
		return row!.id;
	}
	await db
		.prepare(
			`UPDATE posts SET slug = ?, title_en = ?, title_tr = ?, summary_en = ?, summary_tr = ?,
			 body_en = ?, body_tr = ?, is_published = ?, published_at = COALESCE(published_at, ?),
			 updated_at = ? WHERE id = ?`,
		)
		.bind(...values, publishedAt, now(), id)
		.run();
	return id;
}

export async function deletePost(db: D1Database, id: number): Promise<void> {
	await db.prepare('DELETE FROM posts WHERE id = ?').bind(id).run();
}

// ---------- Site texts ----------

export interface SiteText {
	key: string;
	value_en: string;
	value_tr: string;
}

export async function listTexts(db: D1Database): Promise<SiteText[]> {
	const { results } = await db.prepare('SELECT key, value_en, value_tr FROM site_texts ORDER BY key').all<SiteText>();
	return results;
}

// All texts for one language as { key: value }
export async function getTexts(db: D1Database, lang: Lang): Promise<Record<string, string>> {
	const rows = await listTexts(db);
	return Object.fromEntries(rows.map((r) => [r.key, lang === 'tr' ? r.value_tr : r.value_en]));
}

export async function saveText(db: D1Database, t: SiteText): Promise<void> {
	await db
		.prepare(
			`INSERT INTO site_texts (key, value_en, value_tr) VALUES (?, ?, ?)
			 ON CONFLICT(key) DO UPDATE SET value_en = excluded.value_en, value_tr = excluded.value_tr,
			 updated_at = unixepoch()`,
		)
		.bind(t.key, t.value_en, t.value_tr)
		.run();
}

export async function deleteText(db: D1Database, key: string): Promise<void> {
	await db.prepare('DELETE FROM site_texts WHERE key = ?').bind(key).run();
}
