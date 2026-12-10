// Turns manual projects (D1) and GitHub repos into one card shape, used by lists, shelves and the home page.
import { useTranslations, type Lang } from '../i18n/ui';
import { PROJECT_CATEGORIES, isCategory, localized, parseStack, type Project, type ProjectCategory } from './db/content';
import { mediaUrl, type Media } from './db/media';
import type { VisibleRepo } from './github';

export interface CardData {
	href: string;
	title: string;
	summary: string | null;
	label: string | null;
	meta: string | null;
	image: { src: string; alt: string } | null;
	external: boolean;
	openSource: string | null; // badge text, null = no badge
	category: ProjectCategory | null;
	sortOrder: number;
}

export function projectCard(p: Project, lang: Lang, cover?: Media): CardData {
	const t = useTranslations(lang);
	return {
		href: `/${lang}/${p.category === 'mod' ? 'mods' : 'projects'}/${p.slug}/`,
		title: localized(p, 'title', lang) ?? p.slug,
		summary: localized(p, 'summary', lang),
		label: p.category ? t(`category.${p.category}`) : null,
		meta: parseStack(p).join(' · ') || null,
		image: cover ? { src: mediaUrl(cover), alt: localized(cover, 'alt', lang) ?? '' } : null,
		external: false,
		openSource: p.source_url ? t('projects.openSource') : null,
		category: isCategory(p.category) ? p.category : null, // an old/unknown value goes to "other"
		sortOrder: p.sort_order,
	};
}

export function repoCard(r: VisibleRepo, lang: Lang): CardData {
	const t = useTranslations(lang);
	return {
		href: r.html_url,
		title: r.name,
		summary: r.description, // comes from GitHub, English only
		label: r.category ? t(`category.${r.category}`) : t('projects.github'),
		meta: ['GitHub', r.language, `★ ${r.stargazers_count}`].filter(Boolean).join(' · '),
		// No picture: GitHub's generated preview cards crop badly and would send every visitor's IP to GitHub.
		// The card shows its typographic face instead.
		image: null,
		external: true,
		// Only repos with a detected license count as open source (public alone is not)
		openSource: r.license ? t('projects.openSource') : null,
		category: r.category,
		sortOrder: r.sort_order,
	};
}

/*
  Work for the projects list and the home page: repos and projects together, in sort_order.
  GitHub repos come first on ties (owner's preference). Game mods are left out: they have their own page.
*/
export function allCards(projects: Project[], repos: VisibleRepo[], lang: Lang, covers: Map<number, Media>): CardData[] {
	return [
		...repos.map((r) => repoCard(r, lang)),
		...projects.map((p) => projectCard(p, lang, covers.get(p.id))),
	]
		.filter((c) => c.category !== 'mod')
		.sort((a, b) => a.sortOrder - b.sortOrder); // stable sort keeps repos before projects on ties
}

// Types that have at least one card, in PROJECT_CATEGORIES order (untyped counts as "other")
export function usedTypes(cards: CardData[]): ProjectCategory[] {
	const used = new Set(cards.map((c) => c.category ?? 'other'));
	return PROJECT_CATEGORIES.filter((c) => used.has(c));
}
