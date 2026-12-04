import Image from 'next/image';
import Link from 'next/link';
import { mediaPath } from '@/lib/media-urls';
import type {
  ArticleCardData,
  Category,
  Cover,
  EditionCardData,
} from '@/lib/metovia/schema';
import { articlePath, categoryPath, editionPath, formatDate } from '@/lib/site';
import { SectionHeading } from './catalogue';

export function ImageCaption({
  caption,
  copyright,
}: {
  caption?: string;
  copyright?: string;
}) {
  if (!caption && !copyright) return null;
  return (
    <figcaption className="image-caption">
      {caption && <span>{caption}</span>}
      {copyright && <span>Bildnachweis: {copyright}</span>}
    </figcaption>
  );
}

export function EditorialImage({
  cover,
  sizes,
  priority = false,
  contain = false,
}: {
  cover: Cover;
  sizes: string;
  priority?: boolean;
  contain?: boolean;
}) {
  return (
    <div className={`editorial-image${contain ? ' image-contain' : ''}`}>
      <Image
        src={mediaPath(cover.id)}
        alt={cover.alt}
        fill
        sizes={sizes}
        preload={priority}
      />
    </div>
  );
}

export function DateLabel({ value }: { value: string }) {
  return <time dateTime={value}>{formatDate(value)}</time>;
}

export function AuthorInformation({
  author,
  isGuest,
  authorOrganization,
}: Pick<ArticleCardData, 'author' | 'isGuest' | 'authorOrganization'>) {
  if (!author.trim() && !isGuest && !authorOrganization) return null;
  return (
    <span className="author-info">
      {author.trim() && <span>{author}</span>}
      {isGuest && <span className="guest-label">Gastbeitrag</span>}
      {authorOrganization && <span>{authorOrganization}</span>}
    </span>
  );
}

export function ArticleMetadata({
  article,
  minutes,
}: {
  article: ArticleCardData;
  minutes?: number;
}) {
  return (
    <div className="article-meta">
      <AuthorInformation {...article} />
      <DateLabel value={article.publishedAt} />
      {minutes && <span>{minutes} Min. Lesezeit</span>}
    </div>
  );
}

export function CategoryLabel({ category }: Pick<ArticleCardData, 'category'>) {
  return (
    category && (
      <Link
        className="eyebrow category-label"
        href={categoryPath(category.slug)}
      >
        {category.name}
      </Link>
    )
  );
}

export function ArticleCard({
  article,
  variant = 'standard',
  heading = 'h3',
}: {
  article: ArticleCardData;
  variant?: 'standard' | 'brief' | 'row';
  heading?: 'h2' | 'h3';
}) {
  const Heading = heading;
  const href = articlePath(article.slug);
  return (
    <article
      className={`article-card card-${variant} ${article.cover ? 'has-cover' : 'no-cover'}`}
    >
      {variant !== 'brief' && article.cover && (
        <div className="card-cover">
          <EditorialImage
            cover={article.cover}
            sizes={
              variant === 'row'
                ? '(width < 640px) 25vw, 200px'
                : '(width < 640px) 92vw, (width < 900px) 45vw, 31vw'
            }
          />
        </div>
      )}
      <div className="card-copy">
        <CategoryLabel category={article.category} />
        <Heading>
          <Link href={href}>{article.title}</Link>
        </Heading>
        {variant !== 'brief' && article.excerpt && <p>{article.excerpt}</p>}
        <div className="card-date">
          <DateLabel value={article.publishedAt} />
        </div>
      </div>
    </article>
  );
}

export function FeaturedArticle({ article }: { article: ArticleCardData }) {
  const href = articlePath(article.slug);
  return (
    <article
      className={`featured-article ${article.cover ? 'has-cover' : 'no-cover'}`}
    >
      {article.cover && (
        <div className="feature-cover">
          <EditorialImage
            cover={article.cover}
            sizes="(width < 760px) 94vw, (width < 1400px) 64vw, 865px"
            priority
          />
        </div>
      )}
      <div className="feature-copy">
        <CategoryLabel category={article.category} />
        <h1>
          <Link href={href}>{article.title}</Link>
        </h1>
        {article.excerpt && <p>{article.excerpt}</p>}
        <ArticleMetadata article={article} />
      </div>
    </article>
  );
}

export function ArticleGrid({
  articles,
  heading = 'h3',
}: {
  articles: ArticleCardData[];
  heading?: 'h2' | 'h3';
}) {
  return (
    <div className="article-grid">
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} heading={heading} />
      ))}
    </div>
  );
}

export function ArticleList({
  articles,
  heading = 'h3',
}: {
  articles: ArticleCardData[];
  heading?: 'h2' | 'h3';
}) {
  return (
    <ul className="article-list">
      {articles.map((article) => (
        <li key={article.id}>
          <ArticleCard article={article} variant="row" heading={heading} />
        </li>
      ))}
    </ul>
  );
}

export function CategorySection({
  category,
  articles,
}: {
  category: Category;
  articles: ArticleCardData[];
}) {
  return (
    <section className="editorial-section">
      <SectionHeading
        title={category.name}
        href={categoryPath(category.slug)}
      />
      <ArticleGrid articles={articles} />
    </section>
  );
}

export function EditionCard({ edition }: { edition: EditionCardData }) {
  const path = editionPath(edition.slug);
  return (
    <article
      className={`article-card edition-card ${edition.cover ? 'has-cover' : 'no-cover'}`}
    >
      {edition.cover && (
        <div className="card-cover">
          <EditorialImage
            cover={edition.cover}
            sizes="(width < 640px) 90vw, 32vw"
            contain
          />
        </div>
      )}
      <div className="card-copy">
        <p className="eyebrow">
          Ausgabe {edition.issueNumber} · {edition.year}
        </p>
        <h2>
          <Link href={path}>{edition.title}</Link>
        </h2>
        {edition.subtitle && <p>{edition.subtitle}</p>}
        <div className="card-date">
          <DateLabel value={edition.publishedAt} />
        </div>
      </div>
    </article>
  );
}
