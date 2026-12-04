import { notFound } from 'next/navigation';
import { Magazine } from '@/components/chrome';
import { EditionCard } from '@/components/article-cards';
import { Breadcrumbs, PageHeading, Pagination } from '@/components/catalogue';
import { EmptyState, ExpiredPage } from '@/components/states';
import { availableEditions, getCursor, readPage } from '@/lib/editorial';
import { metovia } from '@/lib/metovia/client';
import { pageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';
const path = '/ausgaben';

function getYear(value: string | string[] | undefined) {
  const year =
    typeof value === 'string' && /^\d{4}$/.test(value) ? Number(value) : 0;
  return year >= 1900 && year <= 2200 ? year : undefined;
}

export async function generateMetadata({
  searchParams,
}: PageProps<'/ausgaben'>) {
  const query = await searchParams;
  return pageMetadata(
    'Ausgaben',
    path,
    'Das Archiv der veröffentlichten Ausgaben des WBK Magazins.',
    Boolean(getCursor(query.cursor) || getYear(query.jahr)),
  );
}

export default async function Editions({
  searchParams,
}: PageProps<'/ausgaben'>) {
  const query = await searchParams;
  const year = getYear(query.jahr);
  const cursor = getCursor(query.cursor);
  if (!(await availableEditions())) notFound();
  const result = await readPage(cursor, (value) =>
    metovia.editions({ limit: 12, cursor: value, year }),
  );
  const params: Record<string, string> = year ? { jahr: String(year) } : {};
  return (
    <Magazine active={path}>
      <Breadcrumbs items={[{ name: 'Ausgaben', path }]} />
      <PageHeading title="Ausgaben" />
      <form className="year-form" action={path} method="get">
        <label htmlFor="jahr">Erscheinungsjahr</label>
        <div>
          <input
            id="jahr"
            name="jahr"
            type="number"
            min={1900}
            max={2200}
            defaultValue={year}
          />
          <button type="submit" className="button">
            Filtern
          </button>
        </div>
      </form>
      {!result ? (
        <ExpiredPage path={year ? `${path}?jahr=${year}` : path} />
      ) : (
        <>
          {result.data.length ? (
            <div className="article-grid">
              {result.data.map((edition) => (
                <EditionCard key={edition.id} edition={edition} />
              ))}
            </div>
          ) : (
            <EmptyState title="Für dieses Jahr sind keine Ausgaben verfügbar." />
          )}
          <Pagination
            path={path}
            cursor={cursor}
            next={result.page.nextCursor}
            params={params}
          />
        </>
      )}
    </Magazine>
  );
}
