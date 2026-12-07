# WBK MGZN

Eigenständiges, deutschsprachiges Magazin-Frontend für [wbk-mgzn.de](https://wbk-mgzn.de). Metovia liefert die veröffentlichten Inhalte über die [Content API v1.1.0](https://developer.metovia.de/openapi.json).

## Lokal starten

Node.js 24 LTS ist die CI-Laufzeit. Das Projekt unterstützt auch Node.js 22 ab 22.18 und Node.js 26. pnpm 10 entspricht der in [Vercels Paketmanager-Dokumentation](https://vercel.com/docs/package-managers) unterstützten Linie. TypeScript 6 und ESLint 9 entsprechen den Peer-Dependencies der Next.js-Lint-Konfiguration.

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

In PowerShell entspricht `Copy-Item .env.example .env.local` dem Kopierschritt. Falls PowerShell Skript-Shims blockiert, funktioniert `pnpm.cmd`. Die lokale Seite läuft unter `http://localhost:3000`.

| Variable                 | Wert und Herkunft                                                                                                                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `METOVIA_API_ORIGIN`     | HTTPS-Origin ohne `/v1`, standardmäßig `https://api.metovia.de`.                                                                                                                                                                    |
| `METOVIA_PUBLICATION_ID` | Öffentliche Publikations-UUID des **WBK Magazins** aus der Metovia Content-API-Verwaltung.                                                                                                                                          |
| `METOVIA_API_KEY`        | Publikationsgebundener Secret-Key mit Präfix `mtv_`. Benötigte Scopes für Artikel, Ressorts und Bilder sind `articles:read`, `categories:read` und `media:read`. `editions:read` schaltet den Abruf veröffentlichter Ausgaben frei. |

Publikation und Schlüssel werden in Metovia unter **Einstellungen → Content API** verwaltet. Der Klartext des Schlüssels wird beim Erstellen einmal angezeigt. Hinterlege ihn lokal in `.env.local` und in Vercel als sensible Server-Variable. Für Preview-Deployments eignet sich ein separat widerrufbarer, auf die gewünschte Publikation beschränkter Key.

## Designsystem

- Obsidian, Carbon und Platin bilden die monochrome Oberfläche. Signalrot markiert den Punkt der Wortmarke, Links und ausgewählte Interaktionen.
- Barlow Condensed trägt Wortmarke und Überschriften. DM Sans übernimmt Navigation und Metadaten. Georgia und Instrument Serif geben Fließtext und Zitaten einen ruhigeren Rhythmus.
- Die Startseite verbindet einen bildschirmfüllenden WebGL-Einstieg mit Leitartikel, aktuellen Beiträgen, horizontaler Artikelstrecke und Ressortnavigation. Jede redaktionelle Sektion setzt veröffentlichte Metovia-Inhalte voraus.
- Artikeldetails kombinieren ein randabfallendes Cover, Lesefortschritt und schmale Serifentypografie. Tabellen können innerhalb des Artikels horizontal scrollen. Suche und Navigation verwenden native modale Dialoge.

## Architektur

| Pfad                       | Zuständigkeit                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `src/app`                  | App-Router-Seiten, Metadaten, Freigabezustände, RSS, XML-Sitemap, robots.txt und Medienroute |
| `src/components`           | Magazinshell, redaktionelle Layouts, Artikelkarten, Rich Text und Suche                      |
| `src/components/creative`  | Chromskulptur, Reflexionsszene, Bildshader und scrollgesteuerte Artikelstrecke               |
| `src/app/*css`             | Farb- und Bewegungstokens, Layout, Lesebereich und Creative Experience                       |
| `src/lib/metovia`          | Serverseitiger, typisierter API-Client und Zod-Validierung der dokumentierten Antworten      |
| `src/lib/editorial.ts`     | Artikelabfragen, Ressorts, Lesedauer, Suchabgleich und Cursorbehandlung                      |
| `src/lib/site-pages.ts`    | Veröffentlichung freigegebener Magazin-, Kontakt- und Rechtstexte                            |
| `tests`                    | Lokaler Metovia-Vertragsserver, synthetische Inhalte und Browser-Tests                       |
| `.github/workflows/ci.yml` | Formatierung, Lint, Typecheck, Build und Chromium-Tests                                      |

Next.js Server Components liefern den Hauptinhalt und die Metadaten. Die Startseite lädt das Creative-Web-Bundle nach der Hydrierung. Bilder werden anhand freigegebener Metovia-Medien-IDs über denselben Origin geladen und mit Sharp in den von Next Image angeforderten Größen ausgeliefert. Die Anwendung greift ausschließlich über die Content API auf Metovia zu.

Die Chromskulptur besteht aus zwei gefalteten, prozeduralen Bändern. Three.js und React Three Fiber rendern die Geometrie, Drei erzeugt die Lichtreflexionen und Postprocessing ergänzt bei ausreichender Leistung Bloom. Eigene GLSL-Effekte verformen das Metall und enthüllen das Leitbild in einem kurzen Durchlauf. Außerhalb des Viewports pausiert die Szene. Bei reduzierter Bewegung oder fehlendem WebGL zeigt der Einstieg einen optimierten Frame derselben Skulptur. Die Startseiten-Strecke verwendet GSAP ScrollTrigger mit Lenis auf geeigneten Geräten und natives horizontales Scrollen auf Touch-Geräten. Motion steuert den optionalen Cursorhinweis. React View Transitions verbinden Seitenwechsel und Leitbild, wo der Browser die API unterstützt.

FadeContent, StaggeredMenu, Magnet und ScrollVelocity sind für das Magazin adaptierte React-Bits-Muster. Die Anpassungen verwenden CSS, native Dialoge und die vorhandene Scroll-Orchestrierung. Quellstand und Code sind in der [offiziellen Registry](https://reactbits.dev/r/registry.json) und im [React-Bits-Repository](https://github.com/DavidHDev/react-bits/tree/5427a690fb5f489113f83cbfbde0f29e7f345e0c) dokumentiert. Die [Lizenz](docs/react-bits-license.md) gilt für die übernommenen Teile.

## Metovia-Endpunkte

Alle folgenden Routen verwenden `GET` und `Authorization: Bearer <secret>`. Slugs gelten innerhalb einer Publikation. Die Detailrouten für Artikel und Ausgaben akzeptieren zusätzlich die öffentliche Ressourcen-ID.

| Pfad                                                                   | Nutzung                                                                      |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `/v1/publications/{publicationId}`                                     | Typisierter Abruf des Publikationsdatensatzes mit Status und Epoch           |
| `/v1/publications/{publicationId}/articles`                            | Startseite, Archiv, Ressortfilter, verwandte Artikel, Suche, RSS und Sitemap |
| `/v1/publications/{publicationId}/articles/{articleIdOrSlug}`          | Artikeldetail, veröffentlichter Dokumentbaum, Medienreferenzen und SEO       |
| `/v1/publications/{publicationId}/categories`                          | Ressortnavigation, Startseite und Sitemap                                    |
| `/v1/publications/{publicationId}/categories/{categorySlug}`           | Ressortdetail                                                                |
| `/v1/publications/{publicationId}/editions`                            | Ausgabenarchiv, Navigation, Jahresfilter und Sitemap                         |
| `/v1/publications/{publicationId}/editions/{editionIdOrSlug}`          | Ausgabedetail mit erster Seite des Inhaltsverzeichnisses                     |
| `/v1/publications/{publicationId}/editions/{editionIdOrSlug}/articles` | Weitere Seiten des Inhaltsverzeichnisses                                     |
| `/v1/media/{publicMediaId}`                                            | Validierung von Publikationszugehörigkeit, Medientyp und Freigabe            |
| `/v1/media/{publicMediaId}/file`                                       | Autorisierter WebP-Dateiabruf für den Medienproxy                            |

Listen übernehmen den undurchsichtigen Cursor bei unveränderten Filtern und bleiben bei höchstens 100 Einträgen je Abruf. Artikel können nach Ressort und Veröffentlichungszeitraum abgefragt werden. Die einzige Artikelsortierung ist `publishedAt:desc`, der einzige Status `published`. Ausgaben unterstützen zusätzlich die Jahresfilterung. Inhaltsverzeichnisse bewahren die redaktionelle Reihenfolge von Metovia. Ein Ausgabenlink erscheint erst, wenn die API mindestens eine sichtbare Ausgabe liefert.

Die Suche vergleicht normalisierte Begriffe in Titel, Auszug, Byline und Ressortname. Ein Suchschritt prüft bis zu 100 aktuelle Artikelmetadaten. Über den nächsten Cursor lässt sich die Suche im älteren Bestand fortsetzen. Die API stellt weder eine native Suche noch eine Volltextliste bereit. Die Sitemap führt bis zu 5.000 Artikel und 5.000 Ausgaben pro Abruf oder so viele, wie im Zeitbudget von acht Sekunden je Liste erreichbar sind. Die öffentliche Archivnavigation besteht darüber hinaus fort.

Autoreninformationen stehen als veröffentlichte Byline zur Verfügung. Gastbeiträge können eine Organisation enthalten. Autorenprofile, separate Artikeluntertitel, Featured-Markierungen und Tags fehlen im v1-Vertrag. Der Auszug dient bei Artikeln als Vorspann. Der Leitartikel ist der neueste veröffentlichte Artikel. Ressorts werden sichtbar, sobald Metovia sie mit mindestens einem sichtbaren Artikel liefert. Forms und ASAT gehören zu anderen Metovia-Produkten außerhalb der Content Delivery.

Der Renderer bildet Überschriften, Absätze, Links und Textmarken, Umbrüche, Listen, Zitate, Infoboxen, Tabellen, Bilder und Embed-Blöcke auf React-Elemente ab. Freigegebene externe Frames laden erst nach ausdrücklichem Klick. Spotify, Instagram und Twitch werden entsprechend dem dokumentierten Freigabestand als Anbieterlinks angeboten. Bildunterschriften und Bildnachweise stammen aus Metovia.

## Aktualität und Zugriff

- React dedupliziert identische API-Leseoperationen innerhalb eines Render-Requests. Ein begrenzter Prozesscache hält validierte Antworten bis zu 60 Sekunden. Jede Verwendung erfordert die Live-Autorisierung der jeweiligen Ressource per bedingtem GET. Ein geänderter ETag liefert eine frische Antwort. Bei Fehlern fällt die Ausgabe auf einen neutralen Zustand zurück.
- Redaktionelles HTML und Medien werden dynamisch abgerufen. Der Medienproxy liefert `private, no-store`. Freigaben werden beim nächsten Abruf sichtbar, Rücknahmen wirken beim nächsten Abruf. Die API dokumentiert keinen Webhook für On-Demand-Invalidierung.
- Die offizielle Dokumentation nennt pro Minute 60 Aufrufe je IP ohne Key, 600 je IP mit Key sowie zusätzliche Key- und Organisationsgrenzen. Die App begrenzt parallele Abrufe, verarbeitet `429` als vorübergehende Nichtverfügbarkeit und protokolliert `Retry-After` für den Betrieb. Automatische Wiederholungen würden die Rate-Limits in dieser Situation weiter belasten.
- Browser und Crawler sehen neutrale Fehlermeldungen. Server-Logs enthalten bei HTTP-Fehlern Status, Request-ID und gegebenenfalls `Retry-After`. API-Schlüssel, Originalfehler und URLs aus dem CMS werden dabei ausgespart.
- Canonicals, strukturierte Artikeldaten, Breadcrumbs, Open Graph, RSS und Sitemap nutzen die Ziel-Domain. Vercel Preview und lokale Builds erhalten Indexierungsschutz über Header, Robots-Metadaten und robots.txt.

## Qualitätssicherung

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Der Browser-Test startet den lokalen Vertragsserver und zwei lokale Production-Build-Instanzen. Dadurch lassen sich Preview-Regeln, Produktions-Sitemap, Medien und Änderungen am Veröffentlichungsstatus reproduzierbar prüfen. Der Server lauscht nur auf Loopback. Beispielartikel, Beispiel-Key und Testbilder liegen vollständig unter `tests/` beziehungsweise in der Playwright-Konfiguration. Der Production Build verwendet die serverseitigen Metovia-Variablen.

Die Chromium-Tests prüfen die Startseite bei 390, 768, 1024, 1440 und 1920 Pixeln. Weitere Fälle decken die Tastaturnavigation, Axe-Prüfungen, den Lesefortschritt, das Scrollen durch die horizontale Strecke, Suche, fehlende Bilder und Metadaten, reduzierte Bewegung, deaktiviertes WebGL, API-Ausfälle und den Widerruf von Inhalten ab. Die Prüfung verwendet den lokalen Vertragsserver und Playwrights Chromium mit SwiftShader.

### Browser-Aufnahmen

Die Aufnahmen zeigen den Production Build im lokalen Testprofil mit Beispielinhalten.

| Ansicht                                 | Aufnahme                                                                                              |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| WebGL-Startseite, 1440 × 1100           | [Desktop](docs/qa/desktop.png)                                                                        |
| Startseite, 390 × 960                   | [Mobil](docs/qa/mobil.png)                                                                            |
| Startseite, weitere Breiten             | [768 px](docs/qa/start-768.png), [1024 px](docs/qa/start-1024.png), [1920 px](docs/qa/start-1920.png) |
| Leitartikel und Textstrecke             | [Leitartikel](docs/qa/leitartikel.png), [Strecke](docs/qa/strecke.png)                                |
| Artikel, 1440 × 1100                    | [Artikeldetail](docs/qa/artikel.png)                                                                  |
| Modale Dialoge                          | [Navigation](docs/qa/menue.png), [Suche](docs/qa/suche.png)                                           |
| Startseite ohne veröffentlichte Artikel | [Leerzustand](docs/qa/leer.png)                                                                       |

Für neue Aufnahmen `QA_SCREENSHOT_DIR=docs/qa` setzen und die Browser-Tests ausführen. Die fotografischen [Testbilder](tests/assets/README.md) stammen von Unsplash und liegen außerhalb der Produktionsrouten.

## Vercel und Freigabe

Das Vercel-Projekt heißt `wbk-mgzn`. `vercel.json` setzt den Next.js-Build. Vercel erkennt pnpm anhand des Lockfiles. Die vorgesehenen Einstellungen sind GitHub-Repository `wbk-mgzn/wbk-mgzn-web`, Production Branch `main`, primäre Domain `wbk-mgzn.de` und Weiterleitung von `www.wbk-mgzn.de` auf die primäre Domain. Die [Domain-Weiterleitung](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting) wird in Vercel konfiguriert.

Stand 4. Dezember 2026 lieferte die Vercel-Projektabfrage für das neue Projekt keine Environment Variables, Domains oder Deployments. Die bestehende WWW-Domain lieferte bereits eine Website aus und die Apex-Domain leitete dorthin. Ein Wechsel der Domain-Zuordnung erfordert einen koordinierten Cutover.

Vor der Produktionsfreigabe:

1. Die Metovia-Publikations-UUID und die passenden Content-API-Scopes in Vercel eintragen. Artikel, Kategorien, Medien, RSS und bei Freigabe Ausgaben mit echten veröffentlichten Daten prüfen.
2. Freigegebene Texte für Über das Magazin, Redaktion, Kontakt, Impressum und Datenschutz bereitstellen. Jede Seite wird nach Eintrag in `publishedSitePages` unter `/magazin/<slug>` samt Footer-Link und Sitemap-Eintrag erreichbar.
3. Das Vercel-Projekt mit GitHub und `main` verbinden. Einen geschützten Preview-Build mit den vorgesehenen Variablen und Zugriffsrechten für die Freigabe prüfen.
4. Die Domain-Zuordnung mit der bestehenden Auslieferung abstimmen und beim Cutover Canonical, WWW-Weiterleitung, robots.txt, Sitemap und RSS über die Live-Domain prüfen.

### Artikel-Renderer

Der Artikelbody nutzt `@metovia/article-renderer` 1.1.0 ohne das
Metovia-Stylesheet. WBK liefert das Layout, die Bilddarstellung mit
Bildnachweisen und die bestehende Einwilligung für externe Inhalte. Ein
eigenständiger serverseitiger Client liefert veröffentlichte Daten und
autorisiert die Medien für die gewählte Publikation.

Der Versionspin setzt das öffentliche npm-Release voraus. Der
[Renderer-PR](https://github.com/metovia-app/metovia-renderer/pull/1) enthält
Build und Release-Workflow. Vor Freigabe mit `pnpm install --frozen-lockfile`
aus öffentlichen Quellen installieren und den Produktionsbuild prüfen.
