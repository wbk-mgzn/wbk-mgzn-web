import { availableEditions } from '@/lib/editorial';
import { metovia } from '@/lib/metovia/client';
import {
  absolute,
  articlePath,
  categoryPath,
  editionPath,
  indexable,
} from '@/lib/site';
import { sitePageLinks } from '@/lib/site-pages';
import { xml, xmlResponse, xmlUnavailable } from '@/lib/xml';

export const dynamic = 'force-dynamic';

type SitemapEntry = { path: string; publishedAt?: string };

async function listEntries<T extends { slug: string; publishedAt: string }>(
  read: (
    cursor?: string,
  ) => Promise<{ data: T[]; page: { nextCursor: string | null } }>,
  pathFor: (slug: string) => string,
) {
  const items = new Map<string, SitemapEntry>();
  const seen = new Set<string>();
  const deadline = Date.now() + 8_000;
  let cursor: string | undefined;
  do {
    const result = await read(cursor);
    for (const item of result.data) {
      const path = pathFor(item.slug);
      items.set(path, { path, publishedAt: item.publishedAt });
    }
    cursor = result.page.nextCursor ?? undefined;
    if (!cursor || seen.has(cursor) || Date.now() > deadline) break;
    seen.add(cursor);
  } while (seen.size < 50);
  return [...items.values()];
}

export async function GET() {
  if (!indexable)
    return xmlResponse(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>',
    );
  try {
    const [categories, articles, editions] = await Promise.all([
      metovia.categories(),
      listEntries(
        (cursor) => metovia.articles({ limit: 100, cursor }),
        articlePath,
      ),
      availableEditions().then((exists) =>
        exists
          ? listEntries(
              (cursor) => metovia.editions({ limit: 100, cursor }),
              editionPath,
            )
          : [],
      ),
    ]);
    const entries: SitemapEntry[] = [
      { path: '/' },
      { path: '/aktuell' },
      ...sitePageLinks(),
      ...categories.map(({ slug }) => ({ path: categoryPath(slug) })),
      ...articles,
      ...(editions.length ? [{ path: '/ausgaben' }, ...editions] : []),
    ];
    const urls = entries.map(
      ({ path, publishedAt }) =>
        `<url><loc>${xml(absolute(path))}</loc>${publishedAt ? `<lastmod>${xml(publishedAt)}</lastmod>` : ''}</url>`,
    );
    return xmlResponse(
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('\n')}</urlset>`,
    );
  } catch {
    return xmlUnavailable();
  }
}
