import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { Suspense } from 'react';
import { Magazine } from '@/components/chrome';
import { ArticleHeader } from '@/components/article-detail';
import { ReadingProgress } from '@/components/article/reading-progress';
import { Breadcrumbs, JsonLd, SectionHeading } from '@/components/catalogue';
import { ContentRenderer } from '@/components/content-renderer';
import { ArticleGrid } from '@/components/article-cards';
import { PageLoading } from '@/components/states';
import { getArticle } from '@/lib/editorial';
import { mediaPath } from '@/lib/media-urls';
import { metovia } from '@/lib/metovia/client';
import type { Article } from '@/lib/metovia/schema';
import {
  absolute,
  articleDescription,
  articlePath,
  canonicalPath,
  categoryPath,
  pageMetadata,
  site,
} from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: PageProps<'/artikel/[slug]'>): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  const path = canonicalPath(
    article.seo.canonicalUrl ?? article.canonicalUrl,
    articlePath(article.slug),
  );
  const title = article.seo.title || article.title;
  const description = article.seo.description || articleDescription(article);
  const image = article.seo.image ?? article.cover;
  const images = image
    ? [{ url: mediaPath(image.id), alt: image.alt }]
    : ['/opengraph-image'];
  return {
    ...pageMetadata(title, path, description),
    openGraph: {
      type: 'article',
      title,
      description,
      url: path,
      images,
      siteName: site.name,
      locale: 'de_DE',
      publishedTime: article.publishedAt,
      section: article.category?.name,
      authors: article.author.trim() ? [article.author] : undefined,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

async function RelatedArticles({ article }: { article: Article }) {
  const result = await metovia
    .articles({ limit: 4, category: article.category?.slug })
    .catch(() => null);
  const related = result?.data
    .filter((item) => item.id !== article.id)
    .slice(0, 3);
  if (!related?.length) return null;
  return (
    <section className="wrap editorial-section related-articles">
      <SectionHeading
        title={
          article.category
            ? `Mehr aus ${article.category.name}`
            : 'Weitere Artikel'
        }
        href={
          article.category ? categoryPath(article.category.slug) : '/aktuell'
        }
      />
      <ArticleGrid articles={related} />
    </section>
  );
}

export default async function ArticlePage({
  params,
}: PageProps<'/artikel/[slug]'>) {
  const { slug } = await params;
  const article = await getArticle(slug);
  const path = articlePath(article.slug);
  if (slug !== article.slug) permanentRedirect(path);
  const category = article.category;
  const breadcrumbs = category
    ? [{ name: category.name, path: categoryPath(category.slug) }]
    : [{ name: 'Aktuell', path: '/aktuell' }];
  const image = article.seo.image ?? article.cover;
  return (
    <Magazine
      reading
      active={category ? categoryPath(category.slug) : '/aktuell'}
    >
      <ReadingProgress articleId="magazine-article" />
      <div className="wrap">
        <Breadcrumbs items={[...breadcrumbs, { name: article.title, path }]} />
      </div>
      <article id="magazine-article">
        <ArticleHeader article={article} />
        <ContentRenderer content={article.content} media={article.media} />
        <JsonLd
          value={{
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: article.title,
            description: articleDescription(article),
            datePublished: article.publishedAt,
            inLanguage: site.language,
            url: absolute(path),
            mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(path) },
            image: image
              ? absolute(mediaPath(image.id))
              : absolute('/opengraph-image'),
            author: article.author.trim()
              ? {
                  '@type': article.isGuest ? 'Person' : undefined,
                  name: article.author,
                }
              : undefined,
            publisher: {
              '@type': 'Organization',
              name: site.name,
              url: site.origin,
              logo: absolute('/icon'),
            },
            articleSection: category?.name,
          }}
        />
      </article>
      <Suspense
        fallback={
          <div className="wrap">
            <PageLoading />
          </div>
        }
      >
        <RelatedArticles article={article} />
      </Suspense>
    </Magazine>
  );
}
