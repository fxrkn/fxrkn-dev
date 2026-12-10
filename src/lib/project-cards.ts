// Turns manual projects (D1) and GitHub repos into the props ProjectRow.astro needs.
// Used by the home page and the projects page.
import { useTranslations, type Lang } from '../i18n/ui';
import { localized, parseStack, type Project } from './db/content';
import { mediaUrl, type Media } from './db/media';
import type { Repo } from './github';

export interface CardData {
	href: string;
	title: string;
	summary: string | null;
	label: string | null;
	meta: string | null;
	image: { src: string; alt: string } | null;
	external: boolean;
}

export function projectCard(p: Project, lang: Lang, cover?: Media): CardData {
	const t = useTranslations(lang);
	return {
		href: `/${lang}/projects/${p.slug}/`,
		title: localized(p, 'title', lang) ?? p.slug,
		summary: localized(p, 'summary', lang),
		label: p.category ? t(`category.${p.category}`) : null,
		meta: parseStack(p).join(' · ') || null,
		image: cover ? { src: mediaUrl(cover), alt: localized(cover, 'alt', lang) ?? '' } : null,
		external: false,
	};
}

export function repoCard(r: Repo, lang: Lang): CardData {
	const t = useTranslations(lang);
	return {
		href: r.html_url,
		title: r.name,
		summary: r.description, // comes from GitHub, English only
		label: t('projects.github'),
		meta: [r.language, `★ ${r.stargazers_count}`].filter(Boolean).join(' · '),
		image: null,
		external: true,
	};
}
