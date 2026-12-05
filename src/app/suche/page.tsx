import { Magazine } from '@/components/chrome';
import { ArticleList } from '@/components/article-cards';
import {
  Breadcrumbs,
  PageHeading,
  Pagination,
  SectionHeading,
} from '@/components/catalogue';
import { SearchForm } from '@/components/search-form';
import { EmptyState, ExpiredPage } from '@/components/states';
import { getCursor, readPage, searchArticles } from '@/lib/editorial';
import { pageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata(
  'Suche',
  '/suche',
  'Artikel im WBK Magazin finden.',
  true,
);

export default async function SearchPage({
  searchParams,
}: PageProps<'/suche'>) {
  const query = await searchParams;
  const term = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const cursor = getCursor(query.cursor);
  const result = term
    ? await readPage(cursor, (value) => searchArticles(term, value))
    : null;
  const params = new URLSearchParams({ q: term });
  return (
    <Magazine active="/suche">
      <Breadcrumbs items={[{ name: 'Suche', path: '/suche' }]} />
      <PageHeading title="Suche" />
      <SearchForm term={term} />
      {term && !result && <ExpiredPage path={`/suche?${params}`} />}
      {result && (
        <section className="editorial-section">
          <SectionHeading title={`Suchergebnisse für „${term}“`} />
          {result.data.length ? (
            <ArticleList articles={result.data} />
          ) : (
            <EmptyState
              title={
                result.page.nextCursor
                  ? 'Keine Treffer in diesem Abschnitt.'
                  : 'Keine Treffer.'
              }
            />
          )}
          <Pagination
            path="/suche"
            cursor={cursor}
            next={result.page.nextCursor}
            nextLabel="Ältere Artikel durchsuchen"
            params={{ q: term }}
          />
        </section>
      )}
    </Magazine>
  );
}
