// Mod platforms, recognised by the link's host. Used for button labels ("Steam Workshop", "Nexus Mods").
// Names are brands, so they are not translated. Add a line here to support another platform.
const PLATFORMS: { name: string; hosts: string[] }[] = [
	{ name: 'Steam Workshop', hosts: ['steamcommunity.com'] },
	{ name: 'Nexus Mods', hosts: ['nexusmods.com'] },
];

// "https://www.nexusmods.com/skyrim/mods/1" -> "Nexus Mods"; unknown host or bad URL -> null
export function platformName(url: string): string | null {
	let host: string;
	try {
		host = new URL(url).hostname;
	} catch {
		return null;
	}
	const match = PLATFORMS.find((p) => p.hosts.some((h) => host === h || host.endsWith(`.${h}`)));
	return match?.name ?? null;
}
