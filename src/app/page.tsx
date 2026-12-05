import Link from 'next/link';
import { Suspense } from 'react';
import { Magazine } from '@/components/chrome';
import {
  ArticleGrid,
  EditionCard,
  FeaturedArticle,
} from '@/components/article-cards';
import { JsonLd, SectionHeading } from '@/components/catalogue';
import { ContentNotice, PageLoading } from '@/components/states';
import { DigitalOpening } from '@/components/creative/opening';
import { CreativeMotion } from '@/components/creative/creative-motion';
import {
  CategoryExplorer,
  EditorialSequence,
  EditorialMarquee,
} from '@/components/creative/editorial-sections';
import { getArticleList, getLatestEdition } from '@/lib/editorial';
import { metovia } from '@/lib/metovia/client';
import { pageMetadata, site } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = {
  ...pageMetadata(site.name, '/'),
  title: { absolute: site.name },
};

async function FrontPage() {
  const [latest, departments, edition] = await Promise.allSettled([
    getArticleList({ limit: 30 }),
    metovia.categories(),
    getLatestEdition(),
  ]);
  if (latest.status === 'rejected')
    return (
      <div className="wrap">
        <ContentNotice />
      </div>
    );
  const [lead, ...rest] = latest.value.data;
  if (!lead)
    return (
      <section className="wrap quiet-edition">
        <h1>Hier beginnt das Magazin.</h1>
        <p>
          Hier erscheinen die Artikel des WBK Magazins, sobald sie
          veröffentlicht sind.
        </p>
        {latest.value.publicationAvailable && (
          <Link className="button" href="/rss.xml">
            RSS-Feed
          </Link>
        )}
      </section>
    );

  const recent = rest.slice(0, 3);
  const sequence = rest.slice(3, 8);
  const categories =
    departments.status === 'fulfilled' ? departments.value : [];
  return (
    <>
      <div className="wrap">
        <FeaturedArticle article={lead} />
      </div>
      {recent.length > 0 && (
        <>
          <EditorialMarquee categories={categories} />
          <section className="wrap editorial-section">
            <SectionHeading title="Aktuell" href="/aktuell" />
            <ArticleGrid articles={recent} emphasized />
          </section>
        </>
      )}
      {sequence.length > 1 && <EditorialSequence articles={sequence} />}
      {categories.length > 0 && (
        <CategoryExplorer
          categories={categories}
          articles={latest.value.data}
        />
      )}
      {edition.status === 'fulfilled' && edition.value && (
        <section className="wrap editorial-section front-edition">
          <SectionHeading
            title="Neueste Ausgabe"
            href="/ausgaben"
            linkLabel="Alle Ausgaben"
          />
          <EditionCard edition={edition.value} heading="h3" />
        </section>
      )}
    </>
  );
}

export default function Home() {
  return (
    <Magazine home>
      <JsonLd
        value={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: site.name,
          url: site.origin,
          inLanguage: site.language,
        }}
      />
      <DigitalOpening />
      <CreativeMotion />
      <div id="leitartikel" className="home-editorial">
        <Suspense
          fallback={
            <div className="wrap">
              <PageLoading />
            </div>
          }
        >
          <FrontPage />
        </Suspense>
      </div>
    </Magazine>
  );
}
