import type { CSSProperties } from 'react';
import {
  ArticleContentView,
  type BlockComponent,
} from '@metovia/article-renderer';
import type { Article } from '@/lib/metovia/schema';
import { getEmbed } from '@/lib/embeds';
import { EditorialImage, ImageCaption } from './article-cards';
import { ExternalEmbed } from './embed';

const EmbedBlock: BlockComponent = ({ node }) => {
  const embed = getEmbed(node.attrs);
  return embed ? (
    <ExternalEmbed {...embed} />
  ) : (
    <p className="missing-media">Externer Inhalt nicht verfügbar.</p>
  );
};

export function ArticleBody({ article }: { article: Article }) {
  const assets = new Map(article.media.map((item) => [item.id, item]));

  const MediaBlock: BlockComponent = ({ node }) => {
    const { mediaId, layout, width, caption, alt } = node.attrs ?? {};
    const image = typeof mediaId === 'string' ? assets.get(mediaId) : undefined;
    const imageAlt = typeof alt === 'string' && alt ? alt : (image?.alt ?? '');
    const imageCaption =
      typeof caption === 'string' && caption ? caption : image?.caption;
    const imageLayout =
      typeof layout === 'string' &&
      ['left', 'right', 'center', 'full'].includes(layout)
        ? layout
        : 'block';
    const imageWidth =
      typeof width === 'number' && Number.isInteger(width)
        ? Math.min(100, Math.max(20, width))
        : 100;

    return (
      <figure
        className="inline-media"
        data-layout={imageLayout}
        style={{ '--media-width': imageWidth + '%' } as CSSProperties}
      >
        {image ? (
          <EditorialImage
            cover={{ ...image, alt: imageAlt }}
            sizes="(width < 800px) 94vw, 760px"
            contain
          />
        ) : (
          <p className="missing-media">
            Bild nicht verfügbar{imageAlt ? ': ' + imageAlt : ''}
          </p>
        )}
        <ImageCaption caption={imageCaption} copyright={image?.copyright} />
      </figure>
    );
  };

  return (
    <ArticleContentView
      content={article.content}
      headingOffset={1}
      components={{ mediaImage: MediaBlock, embed: EmbedBlock }}
    />
  );
}
