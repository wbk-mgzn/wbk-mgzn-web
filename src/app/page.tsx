import Link from 'next/link';
import { Suspense } from 'react';
import { Magazine } from '@/components/chrome';
import {
  ArticleCard,
  ArticleGrid,
  CategorySection,
  FeaturedArticle,
} from '@/components/article-cards';
import { JsonLd, SectionHeading } from '@/components/catalogue';
import { ContentNotice, PageLoading } from '@/components/states';
import { getArticleList } from '@/lib/editorial';
import { metovia } from '@/lib/metovia/client';
import { pageMetadata, site } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = {
  ...pageMetadata(site.name, '/'),
  title: { absolute: site.name },
};

function QuietEdition({
  error = false,
  publicationAvailable = true,
}: {
  error?: boolean;
  publicationAvailable?: boolean;
}) {
  return (
    <section className="quiet-edition">
      <div className="quiet-copy">
        {error ? (
          <ContentNotice />
        ) : (
          <>
            <h1>
              Hier beginnt
              <br />
              das Magazin.
            </h1>
            <p>
              Hier erscheinen die Artikel des WBK Magazins, sobald sie
              veröffentlicht sind.
            </p>
            {publicationAvailable && (
              <Link className="button" href="/rss.xml">
                RSS-Feed
              </Link>
            )}
          </>
        )}
      </div>
      <div className="quiet-art" aria-hidden="true">
        <span>
          WBK
          <br />
          MGZN.
        </span>
      </div>
    </section>
  );
}

async function FrontPage() {
  const [latest, departments] = await Promise.allSettled([
    getArticleList({ limit: 30 }),
    metovia.categories(),
  ]);
  if (latest.status === 'rejected') return <QuietEdition error />;
  const [lead, ...rest] = latest.value.data;
  if (!lead)
    return (
      <QuietEdition publicationAvailable={latest.value.publicationAvailable} />
    );
  const brief = rest.slice(0, 3);
  const remaining = rest.slice(3);
  const categories =
    departments.status === 'fulfilled' ? departments.value : [];
  const sections = categories
    .map((category) => ({
      category,
      articles: remaining
        .filter((article) => article.category?.id === category.id)
        .slice(0, 3),
    }))
    .filter((section) => section.articles.length >= 2)
    .slice(0, 5);
  const sectionIds = new Set(
    sections.flatMap(({ articles }) => articles.map(({ id }) => id)),
  );
  const grid = remaining.filter(({ id }) => !sectionIds.has(id)).slice(0, 6);
  return (
    <>
      <div className={`front-grid${brief.length ? '' : ' front-single'}`}>
        <FeaturedArticle article={lead} />
        {brief.length > 0 && (
          <section className="front-brief" aria-labelledby="latest-heading">
            <h2 id="latest-heading" className="eyebrow">
              Aktuell
            </h2>
            {brief.map((article) => (
              <ArticleCard key={article.id} article={article} variant="brief" />
            ))}
          </section>
        )}
      </div>
      {grid.length > 0 && (
        <section className="editorial-section">
          <SectionHeading title="Weitere Artikel" href="/aktuell" />
          <ArticleGrid articles={grid} />
        </section>
      )}
      {sections.map((section) => (
        <CategorySection key={section.category.id} {...section} />
      ))}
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
      <Suspense fallback={<PageLoading />}>
        <FrontPage />
      </Suspense>
    </Magazine>
  );
}
