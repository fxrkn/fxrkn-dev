import type { APIRoute } from 'astro';
import { imageResponse, siteAvatar } from '../lib/site-images';

// The owner's avatar (uploaded, else GitHub's, fetched by the server). 480 px = 2x the largest display size.
// Visitors' browsers never contact GitHub for it.
export const GET: APIRoute = async ({ locals, url }) => {
	const image = await siteAvatar(await locals.getSettings(), 480, url.origin);
	return image ? imageResponse(image, 86_400) : new Response(null, { status: 404, headers: { 'Cache-Control': 'public, max-age=300' } });
};
