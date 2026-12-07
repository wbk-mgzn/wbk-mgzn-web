import { z } from 'zod';

const date = z.iso.datetime({ offset: true });
const id = z.uuid();
const slug = z
  .string()
  .min(1)
  .refine(
    (value) =>
      !/[\/\\\u0000-\u0020]/.test(value) && value !== '.' && value !== '..',
  );

const cover = z.object({
  id,
  url: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
  copyright: z.string().optional(),
});

const articleCategory = z.object({ id, name: z.string(), slug });
export const categorySchema = articleCategory.extend({
  articleCount: z.number().int().positive(),
});

export const mediaSchema = cover.extend({
  publicationId: id,
  caption: z.string(),
  copyright: z.string(),
  mimeType: z.literal('image/webp'),
  size: z
    .number()
    .int()
    .min(0)
    .max(10 * 1024 * 1024),
});

export const publicationSchema = z.object({
  id,
  name: z.string(),
  websiteUrl: z.url().nullable(),
  status: z.literal('published'),
  epoch: z.string().regex(/^\d+$/),
});

const published = z.object({
  id,
  publicationId: id,
  title: z.string(),
  slug,
  publishedAt: date,
  status: z.literal('published'),
  canonicalUrl: z.url().nullable(),
  cover: cover.nullable(),
});

export const articleCardSchema = published.extend({
  excerpt: z.string(),
  category: articleCategory.nullable(),
  author: z.string(),
  isGuest: z.literal(true).optional(),
  authorOrganization: z.string().min(1).optional(),
});

const block = z.enum([
  'doc',
  'paragraph',
  'heading',
  'text',
  'hardBreak',
  'horizontalRule',
  'bulletList',
  'orderedList',
  'listItem',
  'blockquote',
  'table',
  'tableRow',
  'tableCell',
  'tableHeader',
  'mediaImage',
  'infoBox',
  'embed',
]);
const mark = z.object({
  type: z.enum(['bold', 'italic', 'underline', 'link']),
  attrs: z.object({ href: z.string().optional() }).optional(),
});

export type ContentNode = {
  type: z.infer<typeof block>;
  text?: string;
  attrs?: Record<string, string | number | number[] | null>;
  marks?: z.infer<typeof mark>[];
  content?: ContentNode[];
};

const contentNode = z.lazy((): z.ZodType<ContentNode> =>
  z.object({
    type: block,
    text: z.string().optional(),
    attrs: z
      .record(
        z.string(),
        z.union([z.string(), z.number(), z.array(z.number()), z.null()]),
      )
      .optional(),
    marks: z.array(mark).max(4).optional(),
    content: z.array(contentNode).optional(),
  }),
);

function boundedDocument(value: unknown) {
  let count = 0;
  function visit(node: unknown, depth: number): boolean {
    if (++count > 5_000 || depth > 20 || !node || typeof node !== 'object')
      return false;
    if (!('content' in node) || node.content === undefined) return true;
    return (
      Array.isArray(node.content) &&
      node.content.every((child: unknown) => visit(child, depth + 1))
    );
  }
  return (
    visit(value, 0) &&
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    value.type === 'doc'
  );
}

export const articleSchema = articleCardSchema.extend({
  schemaVersion: z.literal(1),
  content: z.unknown().refine(boundedDocument).pipe(contentNode),
  media: z.array(mediaSchema),
  seo: z.object({
    title: z.string(),
    description: z.string(),
    canonicalUrl: z.url().nullable(),
    image: cover.nullable(),
  }),
});

export const editionCardSchema = published.extend({
  subtitle: z.string(),
  description: z.string(),
  issueNumber: z.number().int().positive(),
  year: z.number().int().min(1900).max(2200),
  articleCount: z.number().int().nonnegative(),
});

export const item = <T extends z.ZodType>(data: T) => z.object({ data });
export const page = <T extends z.ZodType>(entry: T) =>
  z.object({
    data: z.array(entry).max(100),
    page: z.object({ nextCursor: z.string().max(1600).nullable() }),
  });
export const editionArticlesSchema = page(
  articleCardSchema.extend({ position: z.number().int().nonnegative() }),
);
export const editionSchema = editionCardSchema.extend({
  articles: editionArticlesSchema,
});

export type Cover = z.infer<typeof cover>;
export type Category = z.infer<typeof categorySchema>;
export type ArticleCardData = z.infer<typeof articleCardSchema>;
export type Article = z.infer<typeof articleSchema>;
export type EditionCardData = z.infer<typeof editionCardSchema>;
export type Media = z.infer<typeof mediaSchema>;
