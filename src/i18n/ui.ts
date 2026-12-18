export const languages = ['en', 'tr'] as const;
export type Lang = (typeof languages)[number];
export const defaultLang: Lang = 'en';

const en = {
	'a11y.skip': 'Skip to content',
	'nav.main': 'Main',
	'nav.home': 'Home',
	'nav.about': 'About',
	'about.toProjects': 'See my projects',
	'nav.projects': 'Projects',
	'nav.mods': 'Mods',
	'nav.blog': 'Writing',
	'nav.categories': 'Categories',
	'theme.toggle': 'Switch theme',
	'home.title': 'Home',
	'home.skills': 'Skills',
	'home.quickLinks': 'Quick links',
	'profile.role': 'Software Developer',
	'projects.title': 'Projects',
	'projects.intro': 'Things I have built: apps, tools and libraries, open source and private.',
	'projects.empty': 'No projects to show.',
	'projects.github': 'GitHub',
	'projects.stack': 'Tech stack',
	'projects.visit': 'Visit',
	'projects.source': 'Source code',
	'projects.openSource': 'Open source',
	'projects.all': 'All',
	'projects.back': 'All projects',
	'category.web': 'Web app',
	'category.tools': 'Tool',
	'category.library': 'Library',
	'category.mod': 'Game mod',
	'category.other': 'Other',
	'categories.web': 'Web apps',
	'categories.tools': 'Tools',
	'categories.library': 'Libraries',
	'categories.mod': 'Game mods',
	'categories.other': 'Other',
	'projects.toMods': 'See my game mods',
	'mods.title': 'Game mods',
	'mods.intro': 'Mods I made for games I play.',
	'mods.empty': 'No mods to show.',
	'mods.back': 'All mods',
	'mods.toProjects': 'See my other projects',
	'media.gallery': 'Images',
	'blog.title': 'Writing',
	'blog.empty': 'No posts yet.',
	'blog.back': 'All posts',
	'notFound.title': 'Page not found',
	'notFound.body': 'The page you are looking for does not exist or has been moved.',
	'notFound.back': 'Back to home',
	'cv.invalid.title': 'Link not valid',
	'cv.invalid.body': 'This link has expired or is not valid. Please ask for a new one.',
};

type Dict = Record<keyof typeof en, string>;

const tr: Dict = {
	'a11y.skip': 'İçeriğe geç',
	'nav.main': 'Ana menü',
	'nav.home': 'Ana sayfa',
	'nav.about': 'Hakkımda',
	'about.toProjects': 'Projelerime göz at',
	'nav.projects': 'Projeler',
	'nav.mods': 'Modlar',
	'nav.blog': 'Yazılar',
	'nav.categories': 'Kategoriler',
	'theme.toggle': 'Temayı değiştir',
	'home.title': 'Ana sayfa',
	'home.skills': 'Yetenekler',
	'home.quickLinks': 'Hızlı bağlantılar',
	'profile.role': 'Yazılım geliştirici',
	'projects.title': 'Projeler',
	'projects.intro': 'Geliştirdiğim uygulamalar, araçlar ve kütüphaneler; açık kaynak olanlar da kapalı olanlar da.',
	'projects.empty': 'Gösterilecek proje yok.',
	'projects.github': 'GitHub',
	'projects.stack': 'Kullanılan teknolojiler',
	'projects.visit': 'Siteye git',
	'projects.source': 'Kaynak kod',
	'projects.openSource': 'Açık kaynak',
	'projects.all': 'Tümü',
	'projects.back': 'Tüm projeler',
	'category.web': 'Web uygulaması',
	'category.tools': 'Araç',
	'category.library': 'Kütüphane',
	'category.mod': 'Oyun modu',
	'category.other': 'Diğer',
	'categories.web': 'Web uygulamaları',
	'categories.tools': 'Araçlar',
	'categories.library': 'Kütüphaneler',
	'categories.mod': 'Oyun modları',
	'categories.other': 'Diğer',
	'projects.toMods': 'Oyun modlarıma göz at',
	'mods.title': 'Oyun modları',
	'mods.intro': 'Oynadığım oyunlar için yaptığım modlar.',
	'mods.empty': 'Gösterilecek mod yok.',
	'mods.back': 'Tüm modlar',
	'mods.toProjects': 'Diğer projelerime göz at',
	'media.gallery': 'Görseller',
	'blog.title': 'Yazılar',
	'blog.empty': 'Henüz yazı yok.',
	'blog.back': 'Tüm yazılar',
	'notFound.title': 'Sayfa bulunamadı',
	'notFound.body': 'Aradığın sayfa yok ya da taşınmış.',
	'notFound.back': 'Ana sayfaya dön',
	'cv.invalid.title': 'Link geçersiz',
	'cv.invalid.body': 'Bu linkin süresi dolmuş ya da geçersiz. Lütfen yeni bir link iste.',
};

const ui: Record<Lang, Dict> = { en, tr };

export function useTranslations(lang: Lang) {
	return (key: keyof Dict) => ui[lang][key];
}

// Pages render on request (server mode), so the URL's lang must be validated
export function isLang(value: string | undefined): value is Lang {
	return languages.includes(value as Lang);
}

export function formatDate(timestamp: number, lang: Lang): string {
	return new Date(timestamp * 1000).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', {
		year: 'numeric', month: 'long', day: 'numeric',
	});
}
