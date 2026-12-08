import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const fixtureOrigin = 'http://127.0.0.1:3199';
const production = 'http://127.0.0.1:3197';
const lead = 'Wem gehört die Stadt?';
const articlePath = '/artikel/wem-gehoert-die-stadt';
const imagePath = '/medien/00000000-0000-4000-8000-000000000020';

async function screenshot(page: Page, name: string) {
  const directory = process.env.QA_SCREENSHOT_DIR;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: join(directory, name),
    animations: 'disabled',
  });
}

async function checkOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
}

async function reportNavigationTiming(page: Page, viewport: string) {
  if (!process.env.QA_SCREENSHOT_DIR) return;
  const timing = await page.evaluate(() => {
    const navigation = performance.getEntriesByType(
      'navigation',
    )[0] as PerformanceNavigationTiming;
    return {
      ttfbMs: Math.round(navigation.responseStart),
      domReadyMs: Math.round(navigation.domContentLoadedEventEnd),
      loadMs: Math.round(navigation.loadEventEnd),
    };
  });
  console.log(`Lokale Browserzeiten (${viewport})`, timing);
}

test.beforeEach(async ({ request }) => {
  expect(
    (await request.post(`${fixtureOrigin}/__state?mode=normal`)).status(),
  ).toBe(204);
});

test('Startseite rendert WebGL, Navigation und Editorial über fünf Bildschirmbreiten', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.setViewportSize({ width: 1440, height: 1100 });
  const response = await page.goto('/');
  expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');
  await expect(page.locator('.opening-visual')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 15_000 },
  );
  await expect(page.locator('.chrome-canvas canvas')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: lead, level: 1 }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator('.feature-cover img')
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Zum Inhalt springen' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.evaluate(() => {
    (document.activeElement as HTMLElement)?.blur();
    scrollTo(0, 0);
  });
  await checkOverflow(page);
  await reportNavigationTiming(page, 'Desktop');
  await screenshot(page, 'desktop.png');
  await page.getByRole('link', { name: 'Zum Magazin' }).click();
  await expect(page).toHaveURL(/#leitartikel$/);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(600);
  await screenshot(page, 'leitartikel.png');
  const a11y = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(a11y.violations).toEqual([]);
  for (const width of [768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await checkOverflow(page);
    await screenshot(page, `start-${width}.png`);
  }
  await page.setViewportSize({ width: 390, height: 960 });
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: lead, level: 1 }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator('.feature-cover img')
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await checkOverflow(page);
  await reportNavigationTiming(page, 'Mobil');
  await screenshot(page, 'mobil.png');
  const nativeMenu = page.locator('dialog.menu-overlay');
  const menu = page.getByRole('dialog', { name: 'Navigation' });
  const trigger = page.getByRole('button', { name: 'Menü', exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Menü schließen' }),
  ).toBeFocused();
  await screenshot(page, 'menue.png');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(nativeMenu).toHaveJSProperty('open', false);
  await trigger.click();
  await page
    .getByRole('navigation', { name: 'Ressorts' })
    .getByRole('link', { name: 'Fotografie' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Fotografie', level: 1 }),
  ).toBeVisible();
  await expect(nativeMenu).toHaveJSProperty('open', false);
  await trigger.click();
  await expect(menu.getByRole('link', { name: 'Fotografie' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(errors).toEqual([]);
});

test('Artikel rendert Metadaten, Rich Text, Medien, Lesedauer und datensparsame Freigaben', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto(articlePath);
  await expect(
    page.getByRole('heading', { name: lead, level: 1 }),
  ).toBeVisible();
  await expect(page.getByText('Mara Beispiel')).toBeVisible();
  await expect(page.getByText('Gastbeitrag')).toBeVisible();
  await expect(page.getByText(/Min. Lesezeit/)).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    `https://wbk-mgzn.de${articlePath}`,
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    'content',
    'article',
  );
  await expect(
    page.locator('meta[property="og:image"]').first(),
  ).toHaveAttribute('content', `https://wbk-mgzn.de${imagePath}`);
  await expect
    .poll(() =>
      page
        .locator('.detail-cover img')
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await screenshot(page, 'artikel.png');
  await page.getByText('Teilen', { exact: true }).click();
  await page.getByRole('button', { name: 'Link kopieren' }).click();
  await expect(page.getByText('Link kopiert')).toBeVisible();
  await expect(page.getByRole('table')).toContainText(
    'Menschen kommen für eine Pause.',
  );
  await page
    .getByText('Testabschnitt 20.', { exact: false })
    .scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator('.reading-progress')
        .evaluate((bar) =>
          Number(new DOMMatrix(getComputedStyle(bar).transform).a),
        ),
    )
    .toBeGreaterThan(0.1);
  await expect(
    page.getByText('Testabschnitt 35.', { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Ein unsicherer Link' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Zum nächsten Abschnitt' }),
  ).toHaveAttribute('href', '#heading-2');
  await expect(
    page.getByText('Der Blick aus der Höhe', { exact: true }),
  ).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ body: 'Test' }),
  );
  await page.getByRole('button', { name: 'Externen Inhalt laden' }).click();
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ',
  );
  await expect(
    page.getByRole('heading', { name: 'Mehr aus Stadtleben' }),
  ).toBeVisible();
  await page.setViewportSize({ width: 320, height: 780 });
  await checkOverflow(page);
  const a11y = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(a11y.violations).toEqual([]);
});

test('Ein Artikel ohne Bild und Byline sowie lange Titel funktionieren auf schmalen Geräten', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto('/artikel/lange-ueberschrift');
  await expect(
    page.getByRole('heading', {
      name: /Die Wege, die wir jeden Tag gehen/,
      level: 1,
    }),
  ).toBeVisible();
  await expect(page.locator('.article-byline .author-info')).toHaveCount(0);
  await expect(page.locator('.detail-cover')).toHaveCount(0);
  await checkOverflow(page);
  await request.post(`${fixtureOrigin}/__state?mode=single`);
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: lead, level: 1 }),
  ).toBeVisible();
  await expect(
    page.locator('.editorial-grid, .feature-cover, .editorial-sequence'),
  ).toHaveCount(0);
  await checkOverflow(page);
});

test('Ressorts ändern sich zur Laufzeit und Archivseiten übernehmen den Cursor', async ({
  page,
  request,
}) => {
  await page.goto('/aktuell');
  await expect(page.getByRole('heading', { name: lead })).toBeVisible();
  await page.getByRole('link', { name: 'Nächste Seite' }).click();
  await expect(
    page.getByRole('heading', { name: 'Das Licht im Treppenhaus' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: lead })).toHaveCount(0);
  await page.goto('/aktuell?cursor=ungueltig');
  await expect(
    page.getByRole('heading', { name: 'Diese Seite ist abgelaufen.' }),
  ).toBeVisible();
  await request.post(`${fixtureOrigin}/__state?mode=new-category`);
  await page.goto('/');
  await expect(
    page.getByRole('link', { name: 'Neues Ressort', exact: true }).last(),
  ).toBeVisible();
  await page.goto('/ressort/neu');
  await expect(
    page.getByRole('heading', { name: 'Neues Ressort', level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: lead })).toBeVisible();
});

test('Reduced Motion und deaktiviertes WebGL behalten den Einstieg und alle Inhalte', async ({
  browser,
}) => {
  for (const reduced of [true, false]) {
    const context = await browser.newContext({
      baseURL: 'http://127.0.0.1:3198',
      reducedMotion: reduced ? 'reduce' : 'no-preference',
      viewport: { width: 390, height: 900 },
    });
    try {
      if (!reduced) {
        await context.addInitScript(() => {
          const original = HTMLCanvasElement.prototype.getContext;
          Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
            value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
              return type.startsWith('webgl')
                ? null
                : Reflect.apply(original, this, [type, ...args]);
            },
          });
        });
      }
      const page = await context.newPage();
      await page.goto('/');
      await expect(page.locator('.opening-visual')).toHaveAttribute(
        'data-ready',
        'false',
      );
      await expect(page.locator('.opening-still')).toBeVisible();
      expect((await context.request.get('/chrome-ribbon.webp')).ok()).toBe(
        true,
      );
      await page.getByRole('link', { name: 'Zum Magazin' }).click();
      await expect(
        page.getByRole('heading', { name: lead, level: 1 }),
      ).toBeVisible();
      await expect(
        page.locator('.chrome-canvas canvas, .shader-reveal'),
      ).toHaveCount(0);
      if (reduced)
        await expect(page.locator('.creative-cursor')).toHaveCount(0);
      await checkOverflow(page);
      await page.getByRole('link', { name: `Artikel lesen – ${lead}` }).click();
      await expect(page).toHaveURL(new RegExp(articlePath + '$'));
      await page.goBack();
      await expect(page).toHaveURL(/#leitartikel$/);
    } finally {
      await context.close();
    }
  }
});

test('Die horizontale Strecke folgt dem Scrollen im großen Archiv', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/');
  const sequence = page.locator('.editorial-sequence');
  await expect(sequence).toHaveAttribute('data-pinned', 'true');
  await page.evaluate(() => document.fonts.ready);
  await sequence.evaluate((section) => {
    window.scrollTo(
      0,
      section.getBoundingClientRect().top + window.scrollY + 220,
    );
  });
  const track = sequence.locator('.sequence-track');
  await expect
    .poll(() =>
      track.evaluate(
        (element) => new DOMMatrix(getComputedStyle(element).transform).m41,
      ),
    )
    .toBeLessThan(-100);
  await expect
    .poll(() =>
      sequence
        .locator('.sequence-sticky')
        .evaluate((element) => Math.abs(element.getBoundingClientRect().top)),
    )
    .toBeLessThan(2);
  await checkOverflow(page);
  await screenshot(page, 'strecke.png');
});

test('Suche findet passende Metadaten in älteren Cursor-Abschnitten', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('link', { name: 'Suche', exact: true });
  await trigger.click();
  const overlay = page.getByRole('dialog', { name: 'Magazin durchsuchen' });
  await expect(overlay.getByLabel('Suchbegriff')).toBeFocused();
  await screenshot(page, 'suche.png');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await overlay
    .getByLabel('Suchbegriff')
    .fill('ungewohnliches archivfundstuck');
  await overlay.getByRole('button', { name: 'Suchen' }).click();
  await expect(
    page.getByRole('heading', { name: 'Keine Treffer in diesem Abschnitt.' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Ältere Artikel durchsuchen' }).click();
  await expect(
    page.getByRole('link', { name: 'Ungewöhnliches Archivfundstück' }),
  ).toBeVisible();
  await expect(page.locator('meta[name=robots]').first()).toHaveAttribute(
    'content',
    /noindex/,
  );
});

test('Ausgabenarchive unterstützen Jahressuche, paginierte Inhaltsverzeichnisse und fehlende Freigaben', async ({
  page,
  request,
}) => {
  await page.goto('/ausgaben');
  await page.getByLabel('Erscheinungsjahr').fill('2025');
  await page.getByRole('button', { name: 'Filtern' }).click();
  await expect(
    page.getByRole('heading', {
      name: 'Für dieses Jahr sind keine Ausgaben verfügbar.',
    }),
  ).toBeVisible();
  await page.goto('/ausgaben');
  await page.getByRole('link', { name: 'Stadt in Bewegung' }).click();
  await expect(
    page.getByRole('heading', { name: 'Inhaltsverzeichnis' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Nächste Seite' }).click();
  await expect(
    page.getByRole('link', { name: 'Das Licht im Treppenhaus' }),
  ).toBeVisible();
  await request.post(`${fixtureOrigin}/__state?mode=without-editions`);
  expect((await request.get('/ausgaben')).status()).toBe(404);
  expect((await request.get('/ausgaben/stadt-in-bewegung')).status()).toBe(404);
});

test('RSS, Produktions-Sitemap, robots.txt und individuelle 404 liefern passende Antworten', async ({
  request,
}) => {
  const feed = await request.get('/rss.xml');
  expect(feed.status()).toBe(200);
  expect(feed.headers()['content-type']).toContain('application/rss+xml');
  expect(await feed.text()).toContain(`https://wbk-mgzn.de${articlePath}`);
  const sitemap = await request.get(`${production}/sitemap.xml`);
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain(
    'https://wbk-mgzn.de/artikel/archivfundstueck',
  );
  expect(await sitemap.text()).toContain(
    'https://wbk-mgzn.de/ausgaben/stadt-in-bewegung',
  );
  expect(await (await request.get('/robots.txt')).text()).toContain(
    'Disallow: /',
  );
  expect(
    await (await request.get(`${production}/robots.txt`)).text(),
  ).toContain('Sitemap: https://wbk-mgzn.de/sitemap.xml');
  const missing = await request.get('/artikel/fehlend');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('Hier fehlt eine Seite.');
  expect((await request.get('/magazin/impressum')).status()).toBe(404);
  expect((await request.get('/kein-pfad')).status()).toBe(404);
});

test('Widerruf, leere Responses, fehlende Verbindung und Rate Limits bleiben sichtbar getrennt', async ({
  page,
  request,
}) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const media = await request.get(`${imagePath}?w=320`);
  expect(media.status()).toBe(200);
  expect(media.headers()['cache-control']).toContain('no-store');
  expect((await request.get(`${imagePath}?w=999999`)).status()).toBe(400);
  expect((await request.get(articlePath)).status()).toBe(200);
  const warm = await request.get(articlePath);
  expect(await warm.text()).toContain(lead);
  expect(await warm.text()).not.toContain('mtv_local_playwright_only');
  await request.post(`${fixtureOrigin}/__state?mode=retired`);
  expect((await request.get(articlePath)).status()).toBe(404);
  expect((await request.get(imagePath)).status()).toBe(404);
  await request.post(`${fixtureOrigin}/__state?mode=empty`);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Hier beginnt das Magazin.' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Ausgaben', exact: true }),
  ).toHaveCount(0);
  await page.locator('.quiet-edition').scrollIntoViewIfNeeded();
  await screenshot(page, 'leer.png');
  await request.post(`${fixtureOrigin}/__state?mode=hidden-publication`);
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Hier beginnt das Magazin.' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'RSS-Feed', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Menü', exact: true }).click();
  await page.getByRole('link', { name: 'Aktuell', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Noch keine Artikel veröffentlicht.' }),
  ).toBeVisible();
  expect((await request.get('/rss.xml')).status()).toBe(503);

  for (const mode of ['broken', 'offline', 'limited', 'invalid', 'forbidden']) {
    await request.post(`${fixtureOrigin}/__state?mode=${mode}`);
    await page.goto('/');
    await expect(
      page.getByRole('heading', {
        name: 'Das Magazin ist gerade nicht erreichbar.',
      }),
    ).toBeVisible();
    expect(await page.locator('body').textContent()).not.toContain(
      'mtv_local_playwright_only',
    );
    expect((await request.get('/rss.xml')).status()).toBe(503);
  }
});
