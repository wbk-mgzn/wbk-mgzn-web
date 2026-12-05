import 'server-only';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { isMetoviaError, metovia } from './metovia/client';
import type { ContentNode } from './metovia/schema';

export const articlesPerPage = 12;

export async function getArticleList(
  options: Parameters<typeof metovia.articles>[0],
) {
  try {
    return { ...(await metovia.articles(options)), publicationAvailable: true };
  } catch (error) {
    if (!isMetoviaError(error, 404)) throw error;
    return {
      data: [],
      page: { nextCursor: null },
      publicationAvailable: false,
    };
  }
}

export const getArticle = cache((slug: string) =>
  resource(slug, 200, metovia.article),
);
export const getCategory = cache((slug: string) =>
  resource(slug, 100, metovia.category),
);
export const getEdition = cache((slug: string) =>
  resource(slug, 200, async (id) => {
    try {
      return await metovia.edition(id, articlesPerPage);
    } catch (error) {
      if (isMetoviaError(error, 403, 405)) notFound();
      throw error;
    }
  }),
);

function validIdentifier(value: string, max: number) {
  return (
    value.length > 0 &&
    value.length <= max &&
    !/[\/\\\u0000-\u0020]/.test(value) &&
    value !== '.' &&
    value !== '..'
  );
}

async function resource<T>(
  id: string,
  max: number,
  read: (id: string) => Promise<T>,
) {
  if (!validIdentifier(id, max)) notFound();
  try {
    return await read(id);
  } catch (error) {
    if (isMetoviaError(error, 404)) notFound();
    throw error;
  }
}

export const getLatestEdition = cache(async () => {
  try {
    return (await metovia.editions({ limit: 1 })).data[0] ?? null;
  } catch (error) {
    // Older deployments and publications without this optional scope hide the archive.
    if (isMetoviaError(error, 403, 404, 405)) return null;
    throw error;
  }
});

export async function availableEditions() {
  return Boolean(await getLatestEdition());
}

export async function readPage<T>(
  cursor: string | undefined,
  read: (cursor?: string) => Promise<T>,
) {
  try {
    return await read(cursor);
  } catch (error) {
    if (cursor && isMetoviaError(error, 400)) return null;
    throw error;
  }
}

export function getCursor(value: string | string[] | undefined) {
  return typeof value === 'string' && value.length <= 1_600 && value.length > 0
    ? value
    : undefined;
}

export function readingTime(content: ContentNode) {
  const segments = new Intl.Segmenter('de', { granularity: 'word' });
  function count(node: ContentNode): number {
    if (node.type === 'text')
      return [...segments.segment(node.text ?? '')].filter(
        (word) => word.isWordLike,
      ).length;
    return node.content?.reduce((sum, child) => sum + count(child), 0) ?? 0;
  }
  return Math.max(1, Math.ceil(count(content) / 220));
}

const normalize = (value: string) =>
  value
    .toLocaleLowerCase('de')
    .replaceAll('ß', 'ss')
    .normalize('NFD')
    .replace(/\p{M}/gu, '');

export async function searchArticles(term: string, cursor?: string) {
  const words = normalize(term).split(/\s+/).filter(Boolean);
  const result = await getArticleList({ limit: 100, cursor });
  return {
    ...result,
    data: result.data.filter((article) => {
      const text = normalize(
        [
          article.title,
          article.excerpt,
          article.author,
          article.category?.name,
        ].join(' '),
      );
      return words.every((word) => text.includes(word));
    }),
  };
}
