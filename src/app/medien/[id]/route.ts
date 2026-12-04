import sharp from 'sharp';
import { mediaWidths, publicId } from '@/lib/media-urls';
import { isMetoviaError, metovia } from '@/lib/metovia/client';

const noStore = { 'Cache-Control': 'private, no-store' };
const maxBytes = 10 * 1024 * 1024;
const allowedWidths = new Set<number>(mediaWidths);

async function imageBuffer(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Empty image');
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(parts, size);
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new Error('Image limit');
    }
    parts.push(value);
  }
}

export async function GET(
  request: Request,
  { params }: RouteContext<'/medien/[id]'>,
) {
  const { id } = await params;
  const width = Number(new URL(request.url).searchParams.get('w') ?? 1200);
  if (!publicId.test(id))
    return new Response(null, { status: 404, headers: noStore });
  if (!allowedWidths.has(width))
    return new Response(null, { status: 400, headers: noStore });
  try {
    const upstream = await metovia.mediaFile(id.toLowerCase());
    if (upstream.headers.get('content-type')?.split(';')[0] !== 'image/webp') {
      await upstream.body?.cancel();
      return new Response(null, { status: 502, headers: noStore });
    }
    const source = await imageBuffer(upstream);
    const image = await sharp(source, { limitInputPixels: 36_000_000 })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 79 })
      .toBuffer();
    return new Response(new Uint8Array(image), {
      headers: {
        ...noStore,
        'Content-Type': 'image/webp',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch (error) {
    if (isMetoviaError(error, 401, 403, 404))
      return new Response(null, { status: 404, headers: noStore });
    return new Response(null, { status: 503, headers: noStore });
  }
}
