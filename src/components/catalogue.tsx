import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { absolute } from '@/lib/site';

export function SectionHeading({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <header className="section-heading">
      <h2>{title}</h2>
      {href && (
        <Link
          href={href}
          className="section-link"
          aria-label={`${linkLabel ?? 'Alle Artikel'} – ${title}`}
        >
          {linkLabel ?? 'Alle Artikel'}
          <ArrowUpRight size={17} aria-hidden />
        </Link>
      )}
    </header>
  );
}

export function PageHeading({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker?: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-heading">
      {kicker && <p className="eyebrow">{kicker}</p>}
      <h1>{title}</h1>
      {children && <div className="page-intro">{children}</div>}
    </header>
  );
}

export function Pagination({
  path,
  cursor,
  next,
  params = {},
  nextLabel = 'Nächste Seite',
}: {
  path: string;
  cursor?: string;
  next: string | null;
  params?: Record<string, string>;
  nextLabel?: string;
}) {
  if (!cursor && !next) return null;
  const query = new URLSearchParams(params);
  const first = query.size ? `${path}?${query}` : path;
  if (next) query.set('cursor', next);
  return (
    <nav className="pagination" aria-label="Seitennavigation">
      {cursor && (
        <Link className="button button-outline" href={first} prefetch={false}>
          Erste Seite
        </Link>
      )}
      {next && (
        <Link
          className="button"
          rel="next"
          href={`${path}?${query}`}
          prefetch={false}
        >
          {nextLabel}
        </Link>
      )}
    </nav>
  );
}

export function JsonLd({ value }: { value: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replaceAll('<', '\\u003c'),
      }}
    />
  );
}

export function Breadcrumbs({
  items,
}: {
  items: { name: string; path: string }[];
}) {
  const trail = [{ name: 'Startseite', path: '/' }, ...items];
  return (
    <>
      <nav className="breadcrumbs" aria-label="Brotkrumennavigation">
        <ol>
          {trail.map((item, index) => (
            <li key={item.path}>
              {index > 0 && <ChevronRight size={14} aria-hidden />}
              {index === trail.length - 1 ? (
                <span aria-current="page">{item.name}</span>
              ) : (
                <Link href={item.path}>{item.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        value={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: trail.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: absolute(item.path),
          })),
        }}
      />
    </>
  );
}
