import { Fragment, type CSSProperties, type ReactNode } from 'react';
import type { ContentNode, Media } from '@/lib/metovia/schema';
import { getEmbed } from '@/lib/embeds';
import { EditorialImage, ImageCaption } from './article-cards';
import { ExternalEmbed } from './embed';

function safeLink(value: string) {
  if (
    /^#heading-\d+$/.test(value) ||
    /^\/help\/knowledge\/[a-f0-9-]{36}(?:#heading-\d+)?$/i.test(value)
  )
    return value;
  if (/^mailto:[^\s<>@]+@[^\s<>@]+$/i.test(value)) return value;
  if (!/^https?:\/\/[^\s<>\\]+$/i.test(value) || !URL.canParse(value))
    return null;
  const url = new URL(value);
  return !url.username && !url.password ? url.href : null;
}

function textRun(node: ContentNode): ReactNode {
  return (node.marks ?? []).reduce<ReactNode>((text, mark) => {
    switch (mark.type) {
      case 'bold':
        return <strong>{text}</strong>;
      case 'italic':
        return <em>{text}</em>;
      case 'underline':
        return <u>{text}</u>;
      case 'link': {
        const href = safeLink(mark.attrs?.href ?? '');
        return href ? (
          <a href={href} rel="noreferrer">
            {text}
          </a>
        ) : (
          text
        );
      }
    }
  }, node.text);
}

function boundedNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
) {
  return typeof value === 'number' && Number.isInteger(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

function alignment(value: unknown) {
  return value === 'left' || value === 'center' || value === 'right'
    ? value
    : undefined;
}

export function ContentRenderer({
  content,
  media,
}: {
  content: ContentNode;
  media: Media[];
}) {
  const assets = new Map(media.map((item) => [item.id, item]));
  let heading = 0;
  function render(node: ContentNode): ReactNode {
    const attrs = node.attrs ?? {};
    const index = node.type === 'heading' ? ++heading : undefined;
    const children = node.content?.map((child, key) => (
      <Fragment key={key}>{render(child)}</Fragment>
    ));
    switch (node.type) {
      case 'doc':
        return children;
      case 'text':
        return textRun(node);
      case 'paragraph':
        return (
          <p style={{ textAlign: alignment(attrs.textAlign) }}>
            {children?.length ? children : <br />}
          </p>
        );
      case 'heading': {
        const Tag = (['h2', 'h3', 'h4', 'h5'] as const)[
          boundedNumber(attrs.level, 1, 4, 1) - 1
        ];
        return (
          <Tag
            id={`heading-${index}`}
            style={{ textAlign: alignment(attrs.textAlign) }}
          >
            {children}
          </Tag>
        );
      }
      case 'hardBreak':
        return <br />;
      case 'horizontalRule':
        return <hr />;
      case 'bulletList':
        return <ul>{children}</ul>;
      case 'orderedList':
        return (
          <ol start={boundedNumber(attrs.start, 1, 10_000, 1)}>{children}</ol>
        );
      case 'listItem':
        return <li>{children}</li>;
      case 'blockquote':
        return <blockquote>{children}</blockquote>;
      case 'infoBox':
        return (
          <aside
            className="info-box"
            data-kind={
              attrs.kind === 'warning' || attrs.kind === 'tip'
                ? attrs.kind
                : 'info'
            }
          >
            {children}
          </aside>
        );
      case 'table':
        return (
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Tabelle im Artikel"
          >
            <table>
              <tbody>{children}</tbody>
            </table>
          </div>
        );
      case 'tableRow':
        return <tr>{children}</tr>;
      case 'tableCell':
      case 'tableHeader': {
        const Cell = node.type === 'tableHeader' ? 'th' : 'td';
        const width =
          Array.isArray(attrs.colwidth) &&
          attrs.colwidth.every(
            (value) =>
              typeof value === 'number' && value >= 40 && value <= 1200,
          )
            ? attrs.colwidth.reduce((sum, value: number) => sum + value, 0)
            : undefined;
        return (
          <Cell
            colSpan={boundedNumber(attrs.colspan, 1, 12, 1)}
            rowSpan={boundedNumber(attrs.rowspan, 1, 100, 1)}
            style={{ textAlign: alignment(attrs.align), width }}
          >
            {children}
          </Cell>
        );
      }
      case 'mediaImage': {
        const image =
          typeof attrs.mediaId === 'string'
            ? assets.get(attrs.mediaId)
            : undefined;
        const layout =
          typeof attrs.layout === 'string' &&
          ['left', 'right', 'center', 'full'].includes(attrs.layout)
            ? attrs.layout
            : 'block';
        const width = boundedNumber(attrs.width, 20, 100, 100);
        const caption =
          typeof attrs.caption === 'string' && attrs.caption
            ? attrs.caption
            : image?.caption;
        const alt =
          typeof attrs.alt === 'string' && attrs.alt
            ? attrs.alt
            : (image?.alt ?? '');
        return (
          <figure
            className="inline-media"
            data-layout={layout}
            style={{ '--media-width': `${width}%` } as CSSProperties}
          >
            {image ? (
              <EditorialImage
                cover={{ ...image, alt }}
                sizes="(width < 800px) 94vw, 760px"
                contain
              />
            ) : (
              <p className="missing-media">
                Bild nicht verfügbar{alt ? `: ${alt}` : ''}
              </p>
            )}
            <ImageCaption caption={caption} copyright={image?.copyright} />
          </figure>
        );
      }
      case 'embed': {
        const embed = getEmbed(node.attrs);
        return embed ? (
          <ExternalEmbed {...embed} />
        ) : (
          <p className="missing-media">Externer Inhalt nicht verfügbar.</p>
        );
      }
    }
  }
  return <div className="article-prose">{render(content)}</div>;
}
