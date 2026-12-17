import type { APIRoute } from 'astro';
import { renderFavicon } from '../lib/favicon';

// Rendered per request from the site name (admin Settings), so the icon follows the name.
export const GET: APIRoute = async ({ locals }) => {
	const { name } = await locals.getSettings();
	return new Response(renderFavicon(name), {
		headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=300' },
	});
};
