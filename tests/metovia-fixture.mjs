import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const id = (number) =>
  `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
const publicationId = id(1);
const key = 'mtv_local_playwright_only';
const publicationPath = `/v1/publications/${publicationId}`;
const names = [
  ['Stadtleben', 'stadtleben'],
  ['Kultur', 'kultur'],
  ['Gesellschaft', 'gesellschaft'],
  ['Wissen', 'wissen'],
  ['Debatte', 'debatte'],
  ['Fotografie', 'fotografie'],
  ['Perspektiven', 'perspektiven'],
  ['Umwelt', 'umwelt'],
].map(([name, slug], index) => ({ id: id(10 + index), name, slug }));

const images = await Promise.all(
  [
    ['stadt.jpg', 'Blick nach oben zwischen zwei Betonfassaden'],
    ['blick.jpg', 'Gebäude und Straßen aus der Vogelperspektive'],
    ['fenster.jpg', 'Dicht bebaute Häuser in Abendlicht'],
    ['abend.jpg', 'Silhouette einer Stadt bei Nacht'],
  ].map(async ([file, alt], index) => {
    const mediaId = id(20 + index);
    const bytes = await sharp(
      fileURLToPath(new URL(`./assets/${file}`, import.meta.url)),
    )
      .webp()
      .toBuffer();
    return {
      bytes,
      data: {
        id: mediaId,
        publicationId,
        url: `/v1/media/${mediaId}/file`,
        alt,
        caption: alt,
        copyright: 'Unsplash · Testbild',
        size: bytes.length,
        mimeType: 'image/webp',
      },
    };
  }),
);
const cover = ({ data: { id, url, alt, caption, copyright } }) => ({
  id,
  url,
  alt,
  caption,
  copyright,
});

const titles = [
  [
    'Wem gehört die Stadt?',
    'wem-gehoert-die-stadt',
    'Was sich verändert, wenn wir die Straßen, Plätze und Häuser vor unserer Tür mit anderen Augen sehen.',
  ],
  [
    'Was vom Kinoabend bleibt',
    'der-kinoabend',
    'Über gemeinsame Rituale im Dunkeln.',
  ],
  [
    'Die Kunst, einander zuzuhören',
    'zuhoeren',
    'Wenn eine Frage mehr verändert als eine Antwort.',
  ],
  [
    'Ein Wörterbuch für den Wandel',
    'woerterbuch',
    'Begriffe, die uns beim Weiterdenken helfen.',
  ],
  [
    'Fenster zur Nachbarschaft',
    'fenster',
    'Eine kleine Übung im genauen Hinsehen.',
  ],
  [
    'Die Stunde nach dem letzten Zug',
    'letzter-zug',
    'Ein Spaziergang durch eine Stadt, die ihre Geschwindigkeit wechselt.',
  ],
  [
    'Zwischen zwei Haltestellen',
    'haltestellen',
    'Unterwegs auf einer Strecke, die jeden Tag anders aussieht.',
  ],
  [
    'Wer erinnert sich an morgen?',
    'morgen',
    'Ein Gespräch über die Grenzen unserer Vorstellungskraft.',
  ],
  [
    'Die Wege, die wir jeden Tag gehen, und die unerwarteten Begegnungen, die sie erst zu unseren eigenen Wegen machen',
    'lange-ueberschrift',
    'Über Gewohnheiten und ungeplante Umwege.',
  ],
  [
    'Von einem Schreibtisch zum nächsten',
    'schreibtisch',
    'Arbeiten in Räumen, die sich verändern.',
  ],
  [
    'Ein Bild ohne Menschen',
    'ohne-menschen',
    'Was ein Bild erzählt, wenn niemand darauf zu sehen ist.',
  ],
  ['Ein Garten für die ganze Straße', 'garten', 'Wo gemeinsam etwas wächst.'],
  [
    'Das Licht im Treppenhaus',
    'treppenhaus',
    'Eine Beobachtung zwischen den Stockwerken.',
  ],
  ['Jenseits der Uferkante', 'uferkante', 'Die Stadt vom Wasser aus gesehen.'],
  ['Warum der leise Ton zählt', 'leiser-ton', 'Ein Plädoyer für Nuancen.'],
  ['Nur ein Protokoll', 'protokoll', 'Ein Blick in die Notizen.'],
];

const cards = [
  ...titles,
  ...Array.from({ length: 92 }, (_, index) => [
    `Archivbeitrag ${index + 1}`,
    `archiv-${index + 1}`,
    'Ein Beitrag aus dem Testarchiv.',
  ]),
  [
    'Ungewöhnliches Archivfundstück',
    'archivfundstueck',
    'Ein älterer Beitrag aus dem Archiv.',
  ],
  ...Array.from({ length: 300 }, (_, index) => [
    `Beitrag aus dem Langzeitarchiv ${index + 1}`,
    `langzeitarchiv-${index + 1}`,
    'Ein Beitrag aus dem Testarchiv.',
  ]),
].map(([title, slug, excerpt], index) => ({
  id: id(100 + index),
  publicationId,
  title,
  slug,
  excerpt,
  category: names[index < 4 ? index : index % names.length],
  author: index === 8 ? '' : index === 0 ? 'Mara Beispiel' : 'Testredaktion',
  publishedAt: new Date(Date.UTC(2026, 11, 3 - index, 10)).toISOString(),
  status: 'published',
  canonicalUrl: `https://wbk-mgzn.de/artikel/${slug}`,
  cover:
    index === 0
      ? cover(images[0])
      : index >= 4 && index <= 6
        ? cover(images[index - 3])
        : null,
  ...(index === 0
    ? { isGuest: true, authorOrganization: 'Testkollektiv' }
    : {}),
}));

const text = (value, marks) => ({
  type: 'text',
  text: value,
  ...(marks ? { marks } : {}),
});
const node = (type, content, attrs) => ({
  type,
  ...(content ? { content } : {}),
  ...(attrs ? { attrs } : {}),
});
const p = (value) => node('paragraph', [text(value)]);
const body = node('doc', [
  p(
    'Zwischen den Fassaden beginnt ein Gespräch über unsere gemeinsamen Räume. Wer bleibt stehen? Wer zieht weiter? Wer hat entschieden, wie der Platz aussieht?',
  ),
  node('heading', [text('Ein Platz für viele')], { level: 2 }),
  node('paragraph', [
    text('Öffentlicher Raum', [{ type: 'bold' }]),
    text(' entsteht im Alltag. '),
    text('Zum nächsten Abschnitt', [
      { type: 'link', attrs: { href: '#heading-2' } },
    ]),
    node('hardBreak'),
    text('Ein unsicherer Link', [
      { type: 'link', attrs: { href: 'javascript:alert(1)' } },
    ]),
  ]),
  node('blockquote', [
    p('Eine Stadt ist das, was zwischen ihren Gebäuden geschieht.'),
  ]),
  node('bulletList', [
    node('listItem', [p('Hinsehen')]),
    node('listItem', [p('Zuhören')]),
  ]),
  node('orderedList', [node('listItem', [p('Fragen stellen')])], { start: 3 }),
  node('horizontalRule'),
  node('infoBox', [p('Diese Vorschau verwendet ausschließlich Testinhalte.')], {
    kind: 'tip',
  }),
  node('heading', [text('Wie ein Platz sich anfühlt')], { level: 2 }),
  node('table', [
    node('tableRow', [
      node('tableHeader', [p('Ort')]),
      node('tableHeader', [p('Beobachtung')]),
    ]),
    node('tableRow', [
      node('tableCell', [p('Platz')]),
      node('tableCell', [p('Menschen kommen für eine Pause.')]),
    ]),
  ]),
  node('mediaImage', undefined, {
    mediaId: images[1].data.id,
    alt: images[1].data.alt,
    caption: 'Der Blick aus der Höhe',
    layout: 'full',
    width: 100,
  }),
  node('embed', undefined, {
    version: 1,
    provider: 'youtube',
    contentType: 'video',
    contentId: 'aqz-KE-bpKQ',
    canonicalUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    title: 'Testvideo',
  }),
  ...Array.from({ length: 35 }, (_, index) =>
    p(
      `Testabschnitt ${index + 1}. Dieser längere Text dient der visuellen Prüfung des Artikelrasters, der Lesedauer und des Verhaltens am Seitenende.`,
    ),
  ),
]);

const edition = {
  id: id(50),
  publicationId,
  title: 'Stadt in Bewegung',
  slug: 'stadt-in-bewegung',
  subtitle: 'Eine Ausgabe über gemeinsame Räume',
  description: 'Veröffentlichte Testausgabe zur Prüfung des Archivs.',
  issueNumber: 1,
  year: 2026,
  publishedAt: cards[0].publishedAt,
  status: 'published',
  canonicalUrl: 'https://wbk-mgzn.de/ausgaben/stadt-in-bewegung',
  cover: cover(images[2]),
  articleCount: 14,
};

let mode = 'normal';
function send(request, response, data) {
  const payload = JSON.stringify(data);
  const etag = `"${createHash('sha256').update(payload).digest('hex')}"`;
  if (request.headers['if-none-match'] === etag) {
    response.writeHead(304, { etag }).end();
    return;
  }
  response
    .writeHead(200, { 'content-type': 'application/json', etag })
    .end(payload);
}

function paginate(
  request,
  response,
  list,
  searchParams,
  wrap = (result) => result,
) {
  const limit = Number(searchParams.get('limit') ?? 10);
  const key =
    new URL(request.url, 'http://fixture').pathname +
    (searchParams.get('category') ?? '');
  const cursor = searchParams.get('cursor');
  const prefix = `${createHash('sha1').update(key).digest('hex')}.`;
  if (
    cursor &&
    (!cursor.startsWith(prefix) || !/^\d+$/.test(cursor.slice(prefix.length)))
  )
    return response.writeHead(400).end();
  const offset = cursor ? Number(cursor.slice(prefix.length)) : 0;
  send(
    request,
    response,
    wrap({
      data: list.slice(offset, offset + limit),
      page: {
        nextCursor:
          offset + limit < list.length ? `${prefix}${offset + limit}` : null,
      },
    }),
  );
}

createServer((request, response) => {
  const { pathname, searchParams } = new URL(request.url, 'http://fixture');
  if (pathname === '/__ready') return response.writeHead(200).end('ready');
  if (pathname === '/__state' && request.method === 'POST') {
    mode = searchParams.get('mode') ?? 'normal';
    return response.writeHead(204).end();
  }
  if (request.headers.authorization !== `Bearer ${key}`)
    return response.writeHead(401).end();
  if (mode === 'offline') return request.socket.destroy();
  if (mode === 'limited')
    return response.writeHead(429, { 'retry-after': '60' }).end();
  if (mode === 'forbidden') return response.writeHead(403).end();
  if (mode === 'hidden-publication') return response.writeHead(404).end();
  if (mode === 'broken') return response.writeHead(503).end();
  if (mode === 'invalid' && pathname.endsWith('/articles'))
    return send(request, response, { unexpected: true });

  const active =
    mode === 'empty'
      ? []
      : mode === 'single'
        ? [
            {
              ...cards[0],
              cover: null,
              author: '',
              authorOrganization: undefined,
              isGuest: undefined,
              category: null,
            },
          ]
        : mode === 'new-category'
          ? [
              {
                ...cards[0],
                category: { id: id(90), name: 'Neues Ressort', slug: 'neu' },
              },
              ...cards.slice(1),
            ]
          : mode === 'retired'
            ? cards.slice(1)
            : cards;
  const categories = [
    ...names,
    ...active
      .slice(0, 1)
      .map((article) => article.category)
      .filter((category) => category?.slug === 'neu'),
  ]
    .map((category) => ({
      ...category,
      articleCount: active.filter(
        (article) => article.category?.id === category.id,
      ).length,
    }))
    .filter((category) => category.articleCount > 0);

  if (pathname === publicationPath)
    return send(request, response, {
      data: {
        id: publicationId,
        name: 'WBK MGZN',
        websiteUrl: 'https://wbk-mgzn.de',
        status: 'published',
        epoch: '1',
      },
    });
  if (pathname === `${publicationPath}/categories`)
    return send(request, response, { data: categories });
  if (pathname.startsWith(`${publicationPath}/categories/`)) {
    const category = categories.find(({ slug }) =>
      pathname.endsWith(`/${slug}`),
    );
    return category
      ? send(request, response, { data: category })
      : response.writeHead(404).end();
  }
  if (pathname === `${publicationPath}/articles`) {
    if (searchParams.get('status') !== 'published')
      return response.writeHead(400).end();
    const slug = searchParams.get('category');
    return paginate(
      request,
      response,
      active.filter(({ category }) => !slug || category?.slug === slug),
      searchParams,
    );
  }
  if (pathname.startsWith(`${publicationPath}/articles/`)) {
    const article = active.find(
      ({ id, slug }) =>
        pathname.endsWith(`/${id}`) || pathname.endsWith(`/${slug}`),
    );
    if (!article) return response.writeHead(404).end();
    return send(request, response, {
      data: {
        ...article,
        schemaVersion: 1,
        content:
          article.id === cards[0].id ? body : node('doc', [p(article.excerpt)]),
        media: images.map(({ data }) => data),
        seo: {
          title: article.title,
          description: article.excerpt,
          canonicalUrl: article.canonicalUrl,
          image: article.cover,
        },
      },
    });
  }
  if (pathname === `${publicationPath}/editions`) {
    if (mode === 'without-editions') return response.writeHead(403).end();
    const year = searchParams.get('year');
    return paginate(
      request,
      response,
      active.length && (!year || Number(year) === edition.year)
        ? [edition]
        : [],
      searchParams,
    );
  }
  if (
    pathname === `${publicationPath}/editions/${edition.slug}` ||
    pathname === `${publicationPath}/editions/${edition.slug}/articles`
  ) {
    if (mode === 'without-editions') return response.writeHead(403).end();
    if (!active.length) return response.writeHead(404).end();
    const toc = active
      .slice(0, 14)
      .map((article, position) => ({ ...article, position }));
    if (pathname.endsWith('/articles'))
      return paginate(request, response, toc, searchParams);
    const limit = Number(searchParams.get('limit') ?? 10);
    const prefix = createHash('sha1')
      .update(`${pathname}/articles`)
      .digest('hex');
    return send(request, response, {
      data: {
        ...edition,
        articles: {
          data: toc.slice(0, limit),
          page: {
            nextCursor: limit < toc.length ? `${prefix}.${limit}` : null,
          },
        },
      },
    });
  }
  const image = images.find(
    ({ data }) =>
      pathname === `/v1/media/${data.id}` ||
      pathname === `/v1/media/${data.id}/file`,
  );
  if (image && active.length && mode !== 'retired') {
    if (pathname.endsWith('/file'))
      return response
        .writeHead(200, { 'content-type': 'image/webp' })
        .end(image.bytes);
    return send(request, response, { data: image.data });
  }
  return response.writeHead(404).end();
}).listen(3199, '127.0.0.1');
