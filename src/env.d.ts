declare namespace App {
	interface Locals {
		admin?: import('./lib/auth/session').Admin;
		// Site settings, read from D1 on first call and reused for the rest of the request
		getSettings: () => Promise<import('./lib/db/settings').SiteSettings>;
	}
}
