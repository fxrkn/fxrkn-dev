// Steam Workshop import: reads public item details from Steam's keyless Web API.
// Only the name, preview picture and game are used; descriptions stay on the Workshop page.
// The server only ever talks to fixed Steam hosts, never to a URL taken from the form (no SSRF).
import { MAX_IMAGE_BYTES } from './db/media';

const API = 'https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/';
// Hosts Steam serves Workshop previews from. Preview URLs come from Steam's API answer,
// and are still checked against this list before downloading.
const IMAGE_HOSTS = new Set(['images.steamusercontent.com', 'steamuserimages-a.akamaihd.net', 'cdn.steamusercontent.com']);
const WORKSHOP_HOSTS = new Set(['steamcommunity.com', 'www.steamcommunity.com']);
export const MAX_IMPORT = 20; // keeps one request well under Workers' subrequest limit

export interface WorkshopItem {
	id: string;
	url: string; // canonical Workshop page
	title: string;
	previewUrl: string | null;
	appId: number;
}

export function workshopUrl(id: string): string {
	return `https://steamcommunity.com/sharedfiles/filedetails/?id=${id}`;
}

// "https://steamcommunity.com/sharedfiles/filedetails/?id=123" or just "123" -> "123"
export function parseWorkshopId(input: string): string | null {
	const value = input.trim();
	if (/^\d{1,20}$/.test(value)) return value;
	try {
		const url = new URL(value);
		const id = url.searchParams.get('id') ?? '';
		return WORKSHOP_HOSTS.has(url.hostname) && /^\d{1,20}$/.test(id) ? id : null;
	} catch {
		return null;
	}
}

// Details of up to MAX_IMPORT items in one API call. Hidden, banned or deleted items are left out.
export async function fetchWorkshopItems(ids: string[]): Promise<WorkshopItem[]> {
	const body = new URLSearchParams({ itemcount: String(ids.length) });
	ids.forEach((id, i) => body.set(`publishedfileids[${i}]`, id));
	const res = await fetch(API, { method: 'POST', body });
	if (!res.ok) throw new Error(`Steam API error: ${res.status}`);

	type Raw = {
		result: number; publishedfileid: string; title?: string;
		preview_url?: string; consumer_app_id?: number; visibility?: number; banned?: number;
	};
	const data = (await res.json()) as { response?: { publishedfiledetails?: Raw[] } };
	return (data.response?.publishedfiledetails ?? [])
		.filter((d) => d.result === 1 && d.visibility === 0 && !d.banned)
		.map((d) => ({
			id: d.publishedfileid,
			url: workshopUrl(d.publishedfileid),
			title: (d.title ?? '').trim() || d.publishedfileid,
			previewUrl: d.preview_url || null,
			appId: d.consumer_app_id ?? 0,
		}));
}

// Game name for the "tech" line, e.g. 550 -> "Left 4 Dead 2". Null if the store doesn't answer.
export async function fetchGameName(appId: number): Promise<string | null> {
	if (!Number.isInteger(appId) || appId <= 0) return null;
	try {
		const res = await fetch(`https://store.steampowered.com/api/appdetails?appids=${appId}&filters=basic`);
		const data = (await res.json()) as Record<string, { success: boolean; data?: { name?: string } }>;
		return data[appId]?.success ? (data[appId].data?.name ?? null) : null;
	} catch {
		return null;
	}
}

// Downloads a preview from a Steam image host only, size-capped. The caller checks the real type.
export async function downloadPreview(previewUrl: string): Promise<Uint8Array | null> {
	try {
		const url = new URL(previewUrl);
		if (url.protocol !== 'https:' || !IMAGE_HOSTS.has(url.hostname)) return null;
		const res = await fetch(url, { redirect: 'manual' }); // a redirect could lead off Steam
		if (!res.ok || !res.body) return null;
		if (Number(res.headers.get('content-length') ?? 0) > MAX_IMAGE_BYTES) return null;

		// Read with a running limit: the header can be missing or wrong
		const reader = res.body.getReader();
		const chunks: Uint8Array[] = [];
		let size = 0;
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			size += value.length;
			if (size > MAX_IMAGE_BYTES) {
				await reader.cancel();
				return null;
			}
			chunks.push(value);
		}
		const bytes = new Uint8Array(size);
		let offset = 0;
		for (const c of chunks) bytes.set(c, offset), (offset += c.length);
		return bytes;
	} catch {
		return null;
	}
}
