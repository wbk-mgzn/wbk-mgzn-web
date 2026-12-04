// Add approved copy in a dedicated route or set an approved page here before launch.
// The list is deliberately empty until the publisher supplies the texts.
export const sitePageTitles = {
  'ueber-das-magazin': 'Über das Magazin',
  redaktion: 'Redaktion',
  kontakt: 'Kontakt',
  impressum: 'Impressum',
  datenschutz: 'Datenschutz',
} as const;

type SitePageSlug = keyof typeof sitePageTitles;
type SitePage = { paragraphs: string[] };
export const publishedSitePages: Partial<Record<SitePageSlug, SitePage>> = {};

export function getSitePage(slug: string) {
  if (!Object.hasOwn(sitePageTitles, slug)) return undefined;
  const key = slug as SitePageSlug;
  const page = publishedSitePages[key];
  return page && { title: sitePageTitles[key], ...page };
}

export function sitePageLinks() {
  return (Object.keys(publishedSitePages) as SitePageSlug[]).map((slug) => ({
    path: `/magazin/${slug}`,
    title: sitePageTitles[slug],
  }));
}
