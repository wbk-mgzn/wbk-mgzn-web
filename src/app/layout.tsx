import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { indexable, site } from '@/lib/site';

const sans = localFont({
  src: '../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
  weight: '100 1000',
  variable: '--face-sans',
});
const masthead = localFont({
  src: '../../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2',
  weight: '800',
  variable: '--face-masthead',
});
const editorial = localFont({
  src: '../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2',
  variable: '--face-editorial',
  adjustFontFallback: 'Times New Roman',
});
const editorialItalic = localFont({
  src: '../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2',
  variable: '--face-editorial-italic',
  style: 'italic',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    siteName: site.name,
    locale: 'de_DE',
    type: 'website',
    images: ['/opengraph-image'],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: indexable, follow: indexable },
  alternates: { types: { 'application/rss+xml': '/rss.xml' } },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="de"
      className={`${sans.variable} ${masthead.variable} ${editorial.variable} ${editorialItalic.variable}`}
    >
      <body>
        <a href="#inhalt" className="skip-link">
          Zum Inhalt springen
        </a>
        {children}
      </body>
    </html>
  );
}
