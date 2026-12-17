// Template defaults. The live values are edited in the admin panel (Settings) and stored in D1;
// these are used only until a value has been saved there.
export const site = {
	name: 'example.dev', // header logo, tab title suffix, footer
	// Typed name on the home page. Admin "Site texts" profile.name overrides it.
	owner: 'Your Name',
	// Blog section stays hidden (404, no nav link) until there are a few posts
	blogEnabled: false,
	// Profile buttons on the mods page, one per platform. The label comes from the link (src/lib/platforms.ts).
	modProfiles: [] as string[],
	// Contact links in the footer and on the home page. Labels are brand names, so they are not translated.
	links: [] as { label: string; href: string }[],
};
