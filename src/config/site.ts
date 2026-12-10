export const site = {
	name: 'fxrkn.dev', // header logo, tab title suffix, footer
	// Typed name on the home page. Admin "Site texts" profile.name overrides it.
	owner: 'furkan',
	// Blog section stays hidden (404, no nav link) until there are a few posts
	blogEnabled: false,
	// Profile buttons on the mods page, one per platform. The label comes from the link (src/lib/platforms.ts).
	modProfiles: [
		'https://steamcommunity.com/id/fxrkn/myworkshopfiles/',
		// 'https://www.nexusmods.com/profile/...',
	],
	// Contact links in the sidebar. Labels are brand names, so they are not translated.
	links: [
		{ label: 'GitHub', href: 'https://github.com/fxrkn' },
		// { label: 'LinkedIn', href: 'https://www.linkedin.com/in/...' },
		// { label: 'E-mail', href: 'mailto:...' },
	],
};
