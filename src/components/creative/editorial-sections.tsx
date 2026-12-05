import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ArticleCardData, Category } from '@/lib/metovia/schema';
import { categoryPath, site } from '@/lib/site';
import { ArticleCard, EditorialImage } from '../article-cards';
import { SectionHeading } from '../catalogue';

export function EditorialMarquee({ categories }: { categories: Category[] }) {
  const names = categories
    .slice(0, 4)
    .map(({ name }) => name)
    .join(' / ');
  const line = [site.name, names].filter(Boolean).join(' / ');
  return (
    <div className="editorial-marquee" aria-hidden="true">
      <div data-marquee>
        {line} <span>◆</span> {line} <span>◆</span> {line}
      </div>
    </div>
  );
}

export function EditorialSequence({
  articles,
}: {
  articles: ArticleCardData[];
}) {
  return (
    <section className="editorial-sequence" data-sequence>
      <div className="sequence-sticky">
        <div className="wrap">
          <SectionHeading title="Weitere Artikel" href="/aktuell" />
          <p className="sequence-progress eyebrow" aria-hidden="true">
            <span data-sequence-count>01</span> /{' '}
            {String(articles.length).padStart(2, '0')}
          </p>
          <div
            className="sequence-viewport"
            tabIndex={0}
            role="region"
            aria-label="Weitere Artikel horizontal durchsuchen"
          >
            <div className="sequence-track">
              {articles.map((article, index) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  index={index + 1}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CategoryExplorer({
  categories,
  articles,
}: {
  categories: Category[];
  articles: ArticleCardData[];
}) {
  const previews = new Map<string, NonNullable<ArticleCardData['cover']>>();
  for (const { category, cover } of articles) {
    if (category && cover && !previews.has(category.id))
      previews.set(category.id, cover);
  }
  return (
    <section className="wrap editorial-section category-explorer">
      <SectionHeading title="Ressorts" />
      <ul className="category-index">
        {categories.map((category) => {
          const preview = previews.get(category.id);
          return (
            <li key={category.id}>
              <Link
                href={categoryPath(category.slug)}
                prefetch={false}
                data-cursor="Entdecken"
              >
                <span>{category.name}</span>
                {preview && (
                  <div className="category-preview" aria-hidden="true">
                    <EditorialImage
                      cover={{ ...preview, alt: '' }}
                      sizes="260px"
                    />
                  </div>
                )}
                <ArrowUpRight aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
