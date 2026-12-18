// Reads a response body with a size cap. The Content-Length header can be missing or wrong,
// so the limit is also checked while reading. Returns null when the body is missing or too big.
export async function readLimited(res: Response, maxBytes: number): Promise<Uint8Array<ArrayBuffer> | null> {
	if (!res.body) return null;
	if (Number(res.headers.get('content-length') ?? 0) > maxBytes) return null;

	const reader = res.body.getReader();
	const chunks: Uint8Array[] = [];
	let size = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		size += value.length;
		if (size > maxBytes) {
			await reader.cancel();
			return null;
		}
		chunks.push(value);
	}
	const bytes = new Uint8Array(size);
	let offset = 0;
	for (const c of chunks) bytes.set(c, offset), (offset += c.length);
	return bytes;
}
