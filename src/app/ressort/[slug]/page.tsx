import { permanentRedirect } from 'next/navigation';
import { Magazine } from '@/components/chrome';
import { ArticleGrid } from '@/components/article-cards';
import { Breadcrumbs, PageHeading, Pagination } from '@/components/catalogue';
import { EmptyState, ExpiredPage } from '@/components/states';
import {
  articlesPerPage,
  getCategory,
  getCursor,
  readPage,
} from '@/lib/editorial';
import { metovia } from '@/lib/metovia/client';
import { categoryPath, pageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<'/ressort/[slug]'>) {
  const category = await getCategory((await params).slug);
  return pageMetadata(
    category.name,
    categoryPath(category.slug),
    `Artikel aus dem Ressort ${category.name} im WBK Magazin.`,
    Boolean(getCursor((await searchParams).cursor)),
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<'/ressort/[slug]'>) {
  const { slug } = await params;
  const category = await getCategory(slug);
  const path = categoryPath(category.slug);
  if (slug !== category.slug) permanentRedirect(path);
  const cursor = getCursor((await searchParams).cursor);
  const result = await readPage(cursor, (value) =>
    metovia.articles({
      category: category.slug,
      limit: articlesPerPage,
      cursor: value,
    }),
  );
  return (
    <Magazine active={path}>
      <Breadcrumbs items={[{ name: category.name, path }]} />
      <PageHeading title={category.name} kicker="Ressort" />
      {!result ? (
        <ExpiredPage path={path} />
      ) : (
        <>
          {result.data.length ? (
            <ArticleGrid articles={result.data} heading="h2" />
          ) : (
            <EmptyState title="In diesem Ressort sind noch keine Artikel verfügbar." />
          )}
          <Pagination
            path={path}
            cursor={cursor}
            next={result.page.nextCursor}
          />
        </>
      )}
    </Magazine>
  );
}
