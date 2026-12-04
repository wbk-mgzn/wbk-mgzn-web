import type { Metadata } from 'next';
import type { ArticleCardData } from './metovia/schema';

export const site = {
  name: 'WBK MGZN',
  origin: 'https://wbk-mgzn.de',
  description: 'Artikel, Ressorts und Ausgaben des WBK Magazins.',
  language: 'de-DE',
};

export const indexable =
  process.env.VERCEL_ENV === 'production' &&
  Boolean(process.env.METOVIA_PUBLICATION_ID && process.env.METOVIA_API_KEY);
export const articlePath = (slug: string) =>
  `/artikel/${encodeURIComponent(slug)}`;
export const categoryPath = (slug: string) =>
  `/ressort/${encodeURIComponent(slug)}`;
export const editionPath = (slug: string) =>
  `/ausgaben/${encodeURIComponent(slug)}`;
export const absolute = (path: string) => new URL(path, site.origin).href;

const date = new Intl.DateTimeFormat('de-DE', {
  dateStyle: 'long',
  timeZone: 'Europe/Berlin',
});
export const formatDate = (value: string) => date.format(new Date(value));

export function canonicalPath(candidate: string | null, fallback: string) {
  if (!candidate) return fallback;
  const url = new URL(candidate);
  return url.origin === site.origin &&
    url.pathname === fallback &&
    !url.search &&
    !url.hash
    ? url.href
    : fallback;
}

export function pageMetadata(
  title: string,
  path: string,
  description = site.description,
  noindex = false,
): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
      ...(path === '/' ? { types: { 'application/rss+xml': '/rss.xml' } } : {}),
    },
    robots: !indexable
      ? { index: false, follow: false }
      : noindex
        ? { index: false, follow: true }
        : undefined,
    openGraph: {
      type: 'website',
      title,
      description,
      url: path,
      images: ['/opengraph-image'],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/opengraph-image'],
    },
  };
}

export function articleDescription(article: ArticleCardData) {
  return article.excerpt.trim() || site.description;
}
