import 'server-only';
import { cache } from 'react';
import { z } from 'zod';
import {
  articleCardSchema,
  articleSchema,
  categorySchema,
  editionArticlesSchema,
  editionCardSchema,
  editionSchema,
  item,
  mediaSchema,
  page,
  publicationSchema,
} from './schema';

const credentials = z.object({
  origin: z.url(),
  publicationId: z.uuid(),
  key: z.string().regex(/^mtv_[A-Za-z0-9_-]+$/),
});

export class MetoviaError extends Error {
  constructor(
    readonly status: number,
    readonly requestId?: string,
    readonly retryAfter?: string,
  ) {
    super('Metovia content is unavailable');
    this.name = 'MetoviaError';
  }
}

const config = cache(() => {
  const parsed = credentials.safeParse({
    origin: process.env.METOVIA_API_ORIGIN || 'https://api.metovia.de',
    publicationId: process.env.METOVIA_PUBLICATION_ID,
    key: process.env.METOVIA_API_KEY,
  });
  if (!parsed.success) throw new MetoviaError(503);
  const origin = new URL(parsed.data.origin);
  const loopback =
    origin.hostname === '127.0.0.1' || origin.hostname === 'localhost';
  if (
    (origin.protocol !== 'https:' &&
      !(origin.protocol === 'http:' && loopback && !process.env.VERCEL)) ||
    origin.username ||
    origin.password ||
    origin.pathname !== '/' ||
    origin.search ||
    origin.hash
  )
    throw new MetoviaError(503);
  return {
    ...parsed.data,
    publicationId: parsed.data.publicationId.toLowerCase(),
    origin: origin.origin,
  };
});

async function request(path: string, etag?: string) {
  const { origin, key } = config();
  let response: Response;
  try {
    response = await fetch(origin + path, {
      headers: {
        Authorization: `Bearer ${key}`,
        ...(etag ? { 'If-None-Match': etag } : {}),
      },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    console.warn('[Metovia] Netzwerkfehler oder Timeout');
    throw new MetoviaError(503);
  }
  if (!response.ok && response.status !== 304) {
    const requestId = response.headers.get('x-request-id');
    const retryAfter = response.headers.get('retry-after');
    await response.body?.cancel().catch(() => undefined);
    const optionalEditionScope =
      path.includes('/editions') && response.status === 403;
    if (![400, 404].includes(response.status) && !optionalEditionScope) {
      console.warn('[Metovia]', {
        status: response.status,
        requestId,
        retryAfter,
      });
    }
    throw new MetoviaError(
      response.status,
      requestId ?? undefined,
      retryAfter ?? undefined,
    );
  }
  return response;
}

// Keep parsed bodies briefly; every hit still needs resource-specific live authorization.
const bodies = new Map<
  string,
  { etag: string; value: unknown; expires: number }
>();
const json = cache(
  async <Schema extends z.ZodType>(
    path: string,
    schema: Schema,
  ): Promise<z.output<Schema>> => {
    const { origin, key } = config();
    const cacheKey = JSON.stringify([origin, key, path]);
    const entry = bodies.get(cacheKey);
    const current = entry && entry.expires > Date.now() ? entry : undefined;
    let response: Response;
    try {
      response = await request(path, current?.etag);
    } catch (error) {
      bodies.delete(cacheKey);
      throw error;
    }
    if (response.status === 304 && current)
      return current.value as z.output<Schema>;
    bodies.delete(cacheKey);
    const value: unknown = await response.json().catch(() => undefined);
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      console.warn('[Metovia] Antwort entspricht nicht der Content API v1');
      throw new MetoviaError(502);
    }
    const etag = response.headers.get('etag');
    if (etag) {
      if (bodies.size >= 128) {
        const oldest = bodies.keys().next().value;
        if (oldest) bodies.delete(oldest);
      }
      bodies.set(cacheKey, {
        etag,
        value: parsed.data,
        expires: Date.now() + 60_000,
      });
    }
    return parsed.data;
  },
);

const publicationItem = item(publicationSchema);
const categoriesItem = item(z.array(categorySchema).max(1_000));
const categoryItem = item(categorySchema);
const articleItems = page(articleCardSchema);
const articleItem = item(articleSchema);
const editionItems = page(editionCardSchema);
const editionItem = item(editionSchema);
const mediaItem = item(mediaSchema);

function publicationPath() {
  return `/v1/publications/${config().publicationId}`;
}

function query(params: Record<string, string | number | undefined>) {
  const result = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) result.set(name, String(value));
  }
  return `?${result}`;
}

function requirePublication(entries: { publicationId: string }[]) {
  if (entries.some((entry) => entry.publicationId !== config().publicationId))
    throw new MetoviaError(404);
}

export const metovia = {
  async publication() {
    const { data } = await json(publicationPath(), publicationItem);
    if (data.id !== config().publicationId) throw new MetoviaError(404);
    return data;
  },
  async categories() {
    return (await json(`${publicationPath()}/categories`, categoriesItem)).data;
  },
  async category(slug: string) {
    return (
      await json(
        `${publicationPath()}/categories/${encodeURIComponent(slug)}`,
        categoryItem,
      )
    ).data;
  },
  async articles(options: {
    limit: number;
    cursor?: string;
    category?: string;
    publishedAfter?: string;
    publishedBefore?: string;
  }) {
    const result = await json(
      `${publicationPath()}/articles${query({ sort: 'publishedAt:desc', status: 'published', ...options })}`,
      articleItems,
    );
    requirePublication(result.data);
    return result;
  },
  async article(slug: string) {
    const { data } = await json(
      `${publicationPath()}/articles/${encodeURIComponent(slug)}`,
      articleItem,
    );
    requirePublication([data, ...data.media]);
    return data;
  },
  async editions(options: { limit: number; cursor?: string; year?: number }) {
    const result = await json(
      `${publicationPath()}/editions${query({ sort: 'publishedAt:desc', ...options })}`,
      editionItems,
    );
    requirePublication(result.data);
    return result;
  },
  async edition(slug: string, limit: number) {
    const { data } = await json(
      `${publicationPath()}/editions/${encodeURIComponent(slug)}${query({ limit })}`,
      editionItem,
    );
    requirePublication([data, ...data.articles.data]);
    return data;
  },
  async editionArticles(slug: string, limit: number, cursor: string) {
    const result = await json(
      `${publicationPath()}/editions/${encodeURIComponent(slug)}/articles${query({ limit, cursor })}`,
      editionArticlesSchema,
    );
    requirePublication(result.data);
    return result;
  },
  async media(id: string) {
    const { data } = await json(
      `/v1/media/${encodeURIComponent(id)}`,
      mediaItem,
    );
    requirePublication([data]);
    if (data.id !== id) throw new MetoviaError(404);
    return data;
  },
  async mediaFile(id: string) {
    await this.media(id);
    return request(`/v1/media/${encodeURIComponent(id)}/file`);
  },
};

export function isMetoviaError(error: unknown, ...statuses: number[]) {
  return error instanceof MetoviaError && statuses.includes(error.status);
}
