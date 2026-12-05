import type { Article } from '@/lib/metovia/schema';
import { readingTime } from '@/lib/editorial';
import { articlePath, absolute } from '@/lib/site';
import {
  ArticleMetadata,
  CategoryLabel,
  EditorialImage,
  ImageCaption,
} from './article-cards';
import { Share } from './share';
import { ViewTransition } from 'react';
import { FadeContent } from './react-bits/fade-content';

export function ArticleHeader({ article }: { article: Article }) {
  return (
    <>
      <header className="wrap article-heading">
        <CategoryLabel category={article.category} />
        <FadeContent className="article-title">
          <h1>{article.title}</h1>
        </FadeContent>
        {article.excerpt && <p className="article-deck">{article.excerpt}</p>}
        <div className="article-byline">
          <ArticleMetadata
            article={article}
            minutes={readingTime(article.content)}
          />
          <Share
            title={article.title}
            url={absolute(articlePath(article.slug))}
          />
        </div>
      </header>
      {article.cover && (
        <figure className="detail-cover">
          <ViewTransition name={`cover-${article.id}`}>
            <EditorialImage cover={article.cover} priority sizes="100vw" />
          </ViewTransition>
          <ImageCaption
            caption={article.cover.caption}
            copyright={article.cover.copyright}
          />
        </figure>
      )}
    </>
  );
}
