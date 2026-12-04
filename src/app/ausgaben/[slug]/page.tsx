import { permanentRedirect } from 'next/navigation';
import { Magazine } from '@/components/chrome';
import {
  ArticleList,
  DateLabel,
  EditorialImage,
  ImageCaption,
} from '@/components/article-cards';
import {
  Breadcrumbs,
  PageHeading,
  Pagination,
  SectionHeading,
} from '@/components/catalogue';
import { EmptyState, ExpiredPage } from '@/components/states';
import {
  articlesPerPage,
  getCursor,
  getEdition,
  readPage,
} from '@/lib/editorial';
import { mediaPath } from '@/lib/media-urls';
import { metovia } from '@/lib/metovia/client';
import { canonicalPath, editionPath, pageMetadata, site } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<'/ausgaben/[slug]'>) {
  const edition = await getEdition((await params).slug);
  const path = canonicalPath(edition.canonicalUrl, editionPath(edition.slug));
  const metadata = pageMetadata(
    edition.title,
    path,
    edition.description || edition.subtitle || site.description,
    Boolean(getCursor((await searchParams).cursor)),
  );
  if (!edition.cover) return metadata;
  const images = [{ url: mediaPath(edition.cover.id), alt: edition.cover.alt }];
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images },
    twitter: { ...metadata.twitter, images },
  };
}

export default async function EditionPage({
  params,
  searchParams,
}: PageProps<'/ausgaben/[slug]'>) {
  const { slug } = await params;
  const edition = await getEdition(slug);
  const path = editionPath(edition.slug);
  if (slug !== edition.slug) permanentRedirect(path);
  const cursor = getCursor((await searchParams).cursor);
  const result = cursor
    ? await readPage(cursor, () =>
        metovia.editionArticles(edition.slug, articlesPerPage, cursor),
      )
    : edition.articles;
  return (
    <Magazine active="/ausgaben">
      <Breadcrumbs
        items={[
          { name: 'Ausgaben', path: '/ausgaben' },
          { name: edition.title, path },
        ]}
      />
      <div
        className={
          edition.cover ? 'edition-detail has-cover' : 'edition-detail'
        }
      >
        <PageHeading
          title={edition.title}
          kicker={`Ausgabe ${edition.issueNumber} · ${edition.year}`}
        >
          {edition.subtitle && <p>{edition.subtitle}</p>}
          {edition.description && <p>{edition.description}</p>}
          <DateLabel value={edition.publishedAt} />
        </PageHeading>
        {edition.cover && (
          <figure>
            <EditorialImage
              cover={edition.cover}
              sizes="(width < 700px) 90vw, 35vw"
              contain
              priority
            />
            <ImageCaption
              caption={edition.cover.caption}
              copyright={edition.cover.copyright}
            />
          </figure>
        )}
      </div>
      <section className="editorial-section">
        <SectionHeading title="Inhaltsverzeichnis" />
        {!result ? (
          <ExpiredPage path={path} />
        ) : (
          <>
            {result.data.length ? (
              <ArticleList articles={result.data} />
            ) : (
              <EmptyState title="Für diese Ausgabe sind keine Artikel verfügbar." />
            )}
            <Pagination
              path={path}
              cursor={cursor}
              next={result.page.nextCursor}
            />
          </>
        )}
      </section>
    </Magazine>
  );
}
