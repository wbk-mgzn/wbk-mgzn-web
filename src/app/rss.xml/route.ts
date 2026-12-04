import { metovia } from '@/lib/metovia/client';
import { absolute, articlePath, site } from '@/lib/site';
import { xml, xmlResponse, xmlUnavailable } from '@/lib/xml';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { data } = await metovia.articles({ limit: 30 });
    const entries = data.map((article) => {
      const link = xml(absolute(articlePath(article.slug)));
      return `<item><title>${xml(article.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><description>${xml(article.excerpt)}</description><pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>${article.category ? `<category>${xml(article.category.name)}</category>` : ''}</item>`;
    });
    return xmlResponse(
      `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${site.name}</title><link>${site.origin}</link><description>${site.description}</description><language>de-DE</language><atom:link href="${absolute('/rss.xml')}" rel="self" type="application/rss+xml"/>${entries.join('\n')}</channel></rss>`,
      'application/rss+xml',
    );
  } catch {
    return xmlUnavailable();
  }
}
