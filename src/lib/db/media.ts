// Images: file in R2 (MEDIA bucket), record in D1 (media table).
// An image belongs to one project OR one post (or to nothing yet).
// Cover = the image marked is_cover, else the first one (sort_order, then upload order).

export interface Media {
	id: number;
	r2_key: string;
	project_id: number | null;
	post_id: number | null;
	alt_en: string;
	alt_tr: string;
	content_type: string;
	is_cover: number;
	sort_order: number;
}

export type MediaData = Pick<Media, 'project_id' | 'post_id' | 'alt_en' | 'alt_tr' | 'is_cover' | 'sort_order'>;

// What an image can belong to. Maps to a fixed column name (never user input in SQL).
export type MediaOwner = 'project' | 'post';
const OWNER_COLUMN = { project: 'project_id', post: 'post_id' } as const;

// SVG is excluded on purpose: it can contain JavaScript (XSS)
export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
	'image/png': 'png',
	'image/jpeg': 'jpg',
	'image/webp': 'webp',
	'image/gif': 'gif',
	'image/avif': 'avif',
};
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export const mediaUrl = (m: Pick<Media, 'r2_key'>) => `/media/${m.r2_key}`;

export async function listMedia(db: D1Database): Promise<Media[]> {
	const { results } = await db.prepare('SELECT * FROM media ORDER BY id DESC').all<Media>();
	return results;
}

// All images of one project/post, in gallery order
export async function mediaFor(db: D1Database, owner: MediaOwner, id: number): Promise<Media[]> {
	const col = OWNER_COLUMN[owner];
	const { results } = await db
		.prepare(`SELECT * FROM media WHERE ${col} = ? ORDER BY sort_order, id`)
		.bind(id)
		.all<Media>();
	return results;
}

// Splits a gallery into its cover and the remaining images
export function splitCover(images: Media[]): { cover: Media | undefined; rest: Media[] } {
	const cover = images.find((m) => m.is_cover) ?? images[0];
	return { cover, rest: images.filter((m) => m !== cover) };
}

// Cover of every project (or post), keyed by its id. Used by list pages.
export async function coverImages(db: D1Database, owner: MediaOwner = 'project'): Promise<Map<number, Media>> {
	const col = OWNER_COLUMN[owner];
	const { results } = await db
		.prepare(
			`SELECT * FROM (
				SELECT *, ROW_NUMBER() OVER (PARTITION BY ${col} ORDER BY is_cover DESC, sort_order, id) AS rn
				FROM media WHERE ${col} IS NOT NULL
			) WHERE rn = 1`,
		)
		.all<Media>();
	return new Map(results.map((m) => [m[col]!, m]));
}

// Checked before saving: an unknown project/post id would fail the foreign key
// (and on upload, leave a file in R2 without a record)
export async function ownerExists(db: D1Database, data: Pick<MediaData, 'project_id' | 'post_id'>): Promise<boolean> {
	if (data.project_id !== null) {
		return (await db.prepare('SELECT 1 FROM projects WHERE id = ?').bind(data.project_id).first()) !== null;
	}
	if (data.post_id !== null) {
		return (await db.prepare('SELECT 1 FROM posts WHERE id = ?').bind(data.post_id).first()) !== null;
	}
	return true; // belongs to nothing
}

// Only one cover per project/post: marking one clears the others of the same owner
function clearOtherCovers(db: D1Database, data: MediaData, exceptId: number): D1PreparedStatement[] {
	if (!data.is_cover) return [];
	const owner = data.project_id !== null ? 'project' : data.post_id !== null ? 'post' : null;
	if (!owner) return [];
	const col = OWNER_COLUMN[owner];
	return [
		db.prepare(`UPDATE media SET is_cover = 0 WHERE ${col} = ? AND id != ?`).bind(data[col], exceptId),
	];
}

// The R2 key is generated here (random UUID), never taken from the uploaded file name
export async function uploadMedia(db: D1Database, bucket: R2Bucket, file: File, data: MediaData): Promise<void> {
	const ext = ALLOWED_IMAGE_TYPES[file.type];
	const key = `${crypto.randomUUID()}.${ext}`;
	await bucket.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
	const row = await db
		.prepare(
			`INSERT INTO media (r2_key, project_id, post_id, alt_en, alt_tr, content_type, is_cover, sort_order)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
		)
		.bind(key, data.project_id, data.post_id, data.alt_en, data.alt_tr, file.type, data.is_cover, data.sort_order)
		.first<{ id: number }>();
	const clear = clearOtherCovers(db, data, row!.id);
	if (clear.length) await db.batch(clear);
}

export async function updateMedia(db: D1Database, id: number, data: MediaData): Promise<void> {
	await db.batch([
		db
			.prepare(
				`UPDATE media SET project_id = ?, post_id = ?, alt_en = ?, alt_tr = ?, is_cover = ?, sort_order = ?
				 WHERE id = ?`,
			)
			.bind(data.project_id, data.post_id, data.alt_en, data.alt_tr, data.is_cover, data.sort_order, id),
		...clearOtherCovers(db, data, id),
	]);
}

export async function deleteMedia(db: D1Database, bucket: R2Bucket, id: number): Promise<void> {
	const row = await db.prepare('SELECT r2_key FROM media WHERE id = ?').bind(id).first<{ r2_key: string }>();
	if (!row) return;
	await bucket.delete(row.r2_key);
	await db.prepare('DELETE FROM media WHERE id = ?').bind(id).run();
}
