import type { MetadataRoute } from 'next';
import { absolute, indexable } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  return indexable
    ? {
        rules: { userAgent: '*', allow: '/', disallow: ['/suche'] },
        sitemap: absolute('/sitemap.xml'),
      }
    : { rules: { userAgent: '*', disallow: '/' } };
}
