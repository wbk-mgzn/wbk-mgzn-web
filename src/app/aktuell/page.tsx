import { Magazine } from '@/components/chrome';
import { ArticleGrid } from '@/components/article-cards';
import { Breadcrumbs, PageHeading, Pagination } from '@/components/catalogue';
import { EmptyState, ExpiredPage } from '@/components/states';
import { articlesPerPage, getCursor, readPage } from '@/lib/editorial';
import { metovia } from '@/lib/metovia/client';
import { pageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';
export async function generateMetadata({
  searchParams,
}: PageProps<'/aktuell'>) {
  return pageMetadata(
    'Aktuell',
    '/aktuell',
    'Die zuletzt veröffentlichten Artikel des WBK Magazins.',
    Boolean(getCursor((await searchParams).cursor)),
  );
}

export default async function Latest({ searchParams }: PageProps<'/aktuell'>) {
  const cursor = getCursor((await searchParams).cursor);
  const result = await readPage(cursor, (value) =>
    metovia.articles({ limit: articlesPerPage, cursor: value }),
  );
  return (
    <Magazine active="/aktuell">
      <Breadcrumbs items={[{ name: 'Aktuell', path: '/aktuell' }]} />
      <PageHeading title="Aktuell" />
      {!result ? (
        <ExpiredPage path="/aktuell" />
      ) : (
        <>
          {result.data.length ? (
            <ArticleGrid articles={result.data} heading="h2" />
          ) : (
            <EmptyState title="Noch keine Artikel veröffentlicht." />
          )}
          <Pagination
            path="/aktuell"
            cursor={cursor}
            next={result.page.nextCursor}
          />
        </>
      )}
    </Magazine>
  );
}
