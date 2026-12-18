import type { APIRoute } from 'astro';
import { imageResponse, siteFavicon } from '../lib/site-images';

// Home screen icon (apple-touch-icon): Safari does not use SVG favicons. Same source as the favicon,
// as a plain image (iOS rounds the corners itself). 180 px is the size iOS asks for.
export const GET: APIRoute = async ({ locals, url }) => {
	const image = await siteFavicon(await locals.getSettings(), 180, url.origin);
	return image ? imageResponse(image, 86_400) : new Response(null, { status: 404, headers: { 'Cache-Control': 'public, max-age=300' } });
};
