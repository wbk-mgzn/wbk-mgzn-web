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

export function ArticleHeader({ article }: { article: Article }) {
  return (
    <>
      <header className="article-heading">
        <CategoryLabel category={article.category} />
        <h1>{article.title}</h1>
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
          <EditorialImage
            cover={article.cover}
            priority
            sizes="(width < 1350px) 94vw, 1240px"
          />
          <ImageCaption
            caption={article.cover.caption}
            copyright={article.cover.copyright}
          />
        </figure>
      )}
    </>
  );
}
