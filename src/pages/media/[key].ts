import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

// Keys are always "<uuid>.<ext>" (generated on upload). Anything else is rejected
// before touching R2, so crafted paths can't reach other objects.
const KEY_PATTERN = /^[0-9a-f-]{36}\.(png|jpg|webp|gif|avif)$/;

export const GET: APIRoute = async ({ params }) => {
	const key = params.key ?? '';
	if (!KEY_PATTERN.test(key)) return new Response(null, { status: 404 });

	const object = await env.MEDIA.get(key);
	if (!object) return new Response(null, { status: 404 });

	return new Response(object.body, {
		headers: {
			'Content-Type': object.httpMetadata?.contentType ?? 'application/octet-stream',
			// Key is unique per upload, so the file never changes: cache for a year
			'Cache-Control': 'public, max-age=31536000, immutable',
			'X-Content-Type-Options': 'nosniff',
		},
	});
};
