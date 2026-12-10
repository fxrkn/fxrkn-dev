// URL-safe slug from a title: "Ayran Instead of Pills [RNG]" -> "ayran-instead-of-pills-rng", "Şalgam" -> "salgam"
export function slugify(title: string): string {
	const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
	return title
		.toLocaleLowerCase('tr')
		.replace(/[çğıöşü]/g, (c) => map[c])
		.normalize('NFKD')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60)
		.replace(/-+$/, '');
}
