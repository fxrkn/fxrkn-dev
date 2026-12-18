import type { APIRoute } from 'astro';
import { renderFavicon, renderImageFavicon } from '../lib/favicon';
import { siteFavicon } from '../lib/site-images';

// Uploaded favicon, else the avatar (uploaded or GitHub), else the letter of the site name.
// Pages link it with ?v=<version>, which changes with the source, so a day of browser cache is safe.
export const GET: APIRoute = async ({ locals, url }) => {
	const settings = await locals.getSettings();
	const image = await siteFavicon(settings, 64, url.origin);
	return new Response(image ? renderImageFavicon(image) : renderFavicon(settings.name), {
		headers: {
			'Content-Type': 'image/svg+xml',
			// Letter icon: short, so a GitHub hiccup does not stick for a day
			'Cache-Control': `public, max-age=${image ? 86_400 : 300}`,
			'X-Content-Type-Options': 'nosniff',
		},
	});
};
