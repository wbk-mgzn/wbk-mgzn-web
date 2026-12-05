import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ViewTransition, type ReactNode } from 'react';
import { mediaPath } from '@/lib/media-urls';
import type {
  ArticleCardData,
  Cover,
  EditionCardData,
} from '@/lib/metovia/schema';
import { articlePath, categoryPath, editionPath, formatDate } from '@/lib/site';
import { FadeContent } from './react-bits/fade-content';
import { ImageReveal } from './creative/image-reveal';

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
  overlay,
}: {
  cover: Cover;
  sizes: string;
  priority?: boolean;
  contain?: boolean;
  overlay?: ReactNode;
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
      {overlay}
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
  index,
}: {
  article: ArticleCardData;
  variant?: 'standard' | 'row';
  heading?: 'h2' | 'h3';
  index?: number;
}) {
  const Heading = heading;
  const href = articlePath(article.slug);
  return (
    <article
      className={`article-card card-${variant} ${article.cover ? 'has-cover' : 'no-cover'}`}
    >
      {article.cover && (
        <div className="card-cover">
          <EditorialImage
            cover={article.cover}
            sizes={
              variant === 'row'
                ? '(width < 640px) 26vw, 230px'
                : '(width < 640px) 92vw, (width < 1024px) 47vw, (width < 1440px) 36vw, 520px'
            }
          />
        </div>
      )}
      <div className="card-copy">
        {index !== undefined && (
          <span className="article-index" aria-hidden="true">
            {String(index).padStart(2, '0')}
          </span>
        )}
        <CategoryLabel category={article.category} />
        <Heading>
          <Link href={href} data-cursor="Lesen">
            {article.title}
          </Link>
        </Heading>
        {article.excerpt && <p>{article.excerpt}</p>}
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
      <FadeContent className="feature-copy">
        <CategoryLabel category={article.category} />
        <h1>
          <Link href={href} data-cursor="Lesen">
            {article.title}
          </Link>
        </h1>
        {article.excerpt && <p>{article.excerpt}</p>}
        <ArticleMetadata article={article} />
        <Link
          className="feature-action"
          href={href}
          data-magnet
          aria-label={`Artikel lesen – ${article.title}`}
        >
          <span>
            Artikel lesen <ArrowUpRight size={20} aria-hidden />
          </span>
        </Link>
      </FadeContent>
      {article.cover && (
        <figure className="feature-cover">
          <ViewTransition name={`cover-${article.id}`}>
            <EditorialImage
              cover={article.cover}
              sizes="(width < 768px) 94vw, (width < 1440px) 54vw, 860px"
              overlay={<ImageReveal />}
            />
          </ViewTransition>
          <ImageCaption
            caption={article.cover.caption}
            copyright={article.cover.copyright}
          />
        </figure>
      )}
    </article>
  );
}

export function ArticleGrid({
  articles,
  heading = 'h3',
  emphasized = false,
}: {
  articles: ArticleCardData[];
  heading?: 'h2' | 'h3';
  emphasized?: boolean;
}) {
  return (
    <div
      className={emphasized ? 'article-grid editorial-grid' : 'article-grid'}
    >
      {articles.map((article, index) => (
        <ArticleCard
          key={article.id}
          article={article}
          heading={heading}
          index={emphasized ? index + 1 : undefined}
        />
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

export function EditionCard({
  edition,
  heading: Heading = 'h2',
}: {
  edition: EditionCardData;
  heading?: 'h2' | 'h3';
}) {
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
        <Heading>
          <Link href={path}>{edition.title}</Link>
        </Heading>
        {edition.subtitle && <p>{edition.subtitle}</p>}
        <div className="card-date">
          <DateLabel value={edition.publishedAt} />
        </div>
      </div>
    </article>
  );
}
