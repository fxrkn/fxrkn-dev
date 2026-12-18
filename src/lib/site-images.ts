// The owner's avatar and the site favicon. Nothing has to be uploaded: with a GitHub username set,
// the server fetches the GitHub avatar itself and uses it for both. Uploads in admin -> Settings override it.
//   Avatar:  uploaded (R2 "site/avatar")  -> GitHub avatar -> none
//   Favicon: uploaded (R2 "site/favicon") -> avatar        -> letter icon (src/lib/favicon.ts)
// The files sit in the MEDIA bucket under fixed keys; /media/<key> cannot serve them (its key pattern is
// "<uuid>.<ext>" only), they are served by /avatar, /favicon.svg and /touch-icon.
import { env } from 'cloudflare:workers';
import { detectImageType } from './db/media';
import { saveSettings, type SiteSettings } from './db/settings';
import { readLimited } from './http';

export type SiteImageKind = 'avatar' | 'favicon';
export interface SiteImage {
	bytes: Uint8Array<ArrayBuffer>;
	type: string;
}

const R2_KEYS = { avatar: 'site/avatar', favicon: 'site/favicon' } as const;
export const MAX_SITE_IMAGE_BYTES = 512 * 1024; // embedded in the favicon SVG, so kept small

const GITHUB_AVATAR_HOST = 'avatars.githubusercontent.com';
const GITHUB_CACHE_SECONDS = 86_400; // a changed GitHub avatar shows up within a day
const FETCH_TIMEOUT_MS = 5_000;

// Bytes -> image, only for the allowed raster types (never SVG: it could carry script)
function asImage(bytes: Uint8Array<ArrayBuffer> | null): SiteImage | null {
	const type = bytes && detectImageType(bytes);
	return bytes && type ? { bytes, type } : null;
}

async function fromR2(kind: SiteImageKind): Promise<SiteImage | null> {
	const object = await env.MEDIA.get(R2_KEYS[kind]);
	return object ? asImage(new Uint8Array(await object.arrayBuffer())) : null;
}

/*
  github.com/<user>.png answers with a redirect to the avatar host. Redirects are followed by hand:
  only that one hop, and only to https://avatars.githubusercontent.com. Size-capped, type-checked.
  Cached in this data center's Cache API for a day (key under our own origin), so GitHub is asked
  about once a day per size, not on every page view.
*/
async function githubAvatar(username: string, size: number, origin: string): Promise<SiteImage | null> {
	const cacheKey = new Request(`${origin}/__cache/github-avatar/${encodeURIComponent(username.toLowerCase())}/${size}`);
	const cache = await caches.open('github-avatar');
	const hit = await cache.match(cacheKey);
	if (hit) return asImage(new Uint8Array(await hit.arrayBuffer()));

	try {
		const opts = { redirect: 'manual', signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) } as const;
		let res = await fetch(`https://github.com/${encodeURIComponent(username)}.png?size=${size}`, opts);
		if (res.status >= 300 && res.status < 400) {
			const target = new URL(res.headers.get('location') ?? '', 'https://github.com');
			if (target.protocol !== 'https:' || target.hostname !== GITHUB_AVATAR_HOST) return null;
			res = await fetch(target, opts);
		}
		if (!res.ok) return null;
		const image = asImage(await readLimited(res, MAX_SITE_IMAGE_BYTES));
		if (!image) return null;
		await cache.put(
			cacheKey,
			new Response(image.bytes, { headers: { 'Content-Type': image.type, 'Cache-Control': `max-age=${GITHUB_CACHE_SECONDS}` } }),
		);
		return image;
	} catch {
		return null; // timeout or network error: the caller falls back
	}
}

// `size`: the pixel size asked from GitHub (an uploaded image is used as it is)
export async function siteAvatar(s: SiteSettings, size: number, origin: string): Promise<SiteImage | null> {
	if (s.avatarVersion) {
		const uploaded = await fromR2('avatar');
		if (uploaded) return uploaded;
	}
	return s.githubUsername ? githubAvatar(s.githubUsername, size, origin) : null;
}

export async function siteFavicon(s: SiteSettings, size: number, origin: string): Promise<SiteImage | null> {
	if (s.faviconVersion) {
		const uploaded = await fromR2('favicon');
		if (uploaded) return uploaded;
	}
	return siteAvatar(s, size, origin);
}

// Could there be an avatar? (decides whether pages render the <img> / icon links at all)
export const hasAvatar = (s: SiteSettings) => Boolean(s.avatarVersion || s.githubUsername);

// URLs change whenever the source changes, so browsers may cache them for long
export function avatarSrc(s: SiteSettings): string | null {
	if (s.avatarVersion) return `/avatar?v=${encodeURIComponent(s.avatarVersion)}`;
	if (s.githubUsername) return `/avatar?gh=${encodeURIComponent(s.githubUsername.toLowerCase())}`;
	return null;
}

export function faviconVersion(s: SiteSettings): string {
	// The site name is part of it: without any image the letter icon is drawn from the name
	return encodeURIComponent([s.faviconVersion, s.avatarVersion, s.githubUsername.toLowerCase(), s.name].join('~'));
}

// ---------- Admin: upload / remove ----------

// Returns false when the file is not an allowed image or is too big. Nothing is changed then.
export async function saveSiteImage(db: D1Database, kind: SiteImageKind, bytes: Uint8Array<ArrayBuffer>): Promise<boolean> {
	const image = bytes.length <= MAX_SITE_IMAGE_BYTES ? asImage(bytes) : null;
	if (!image) return false;
	await env.MEDIA.put(R2_KEYS[kind], image.bytes, { httpMetadata: { contentType: image.type } });
	await saveSettings(db, kind === 'avatar' ? { 'avatar.version': String(Date.now()) } : { 'favicon.version': String(Date.now()) });
	return true;
}

export async function removeSiteImage(db: D1Database, kind: SiteImageKind): Promise<void> {
	await saveSettings(db, kind === 'avatar' ? { 'avatar.version': '' } : { 'favicon.version': '' });
	await env.MEDIA.delete(R2_KEYS[kind]);
}

// Response for an image, never sniffed as anything else
export function imageResponse(image: SiteImage, maxAge: number): Response {
	return new Response(image.bytes, {
		headers: {
			'Content-Type': image.type,
			'Cache-Control': `public, max-age=${maxAge}`,
			'X-Content-Type-Options': 'nosniff',
		},
	});
}
