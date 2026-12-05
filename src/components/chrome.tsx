import { Suspense, ViewTransition, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Rss } from 'lucide-react';
import { metovia } from '@/lib/metovia/client';
import { getLatestEdition } from '@/lib/editorial';
import { sitePageLinks } from '@/lib/site-pages';
import { NavigationLinks } from './navigation';
import { MenuOverlay } from './navigation/menu-overlay';
import { SearchOverlay } from './navigation/search-overlay';
import { MagazineWordmark } from './navigation/wordmark';
import { SearchForm } from './search-form';

async function DynamicNavigation({ active }: { active?: string }) {
  const [categories, edition] = await Promise.allSettled([
    metovia.categories(),
    getLatestEdition(),
  ]);
  return (
    <NavigationLinks
      active={active}
      categories={categories.status === 'fulfilled' ? categories.value : []}
      editions={edition.status === 'fulfilled' && Boolean(edition.value)}
    />
  );
}

export function MagazineHeader({ active }: { active?: string }) {
  return (
    <header className="site-header">
      <div className="wrap header-layout">
        <MagazineWordmark />
        <div className="header-controls">
          <SearchOverlay active={active === '/suche'}>
            <SearchForm id="overlay-query" />
          </SearchOverlay>
          <MenuOverlay>
            <Suspense fallback={<NavigationLinks active={active} />}>
              <DynamicNavigation active={active} />
            </Suspense>
          </MenuOverlay>
        </div>
      </div>
    </header>
  );
}

export function MagazineFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-layout">
        <nav aria-label="Weitere Seiten">
          <ul>
            <li>
              <Link href="/aktuell">
                Artikelarchiv <ArrowUpRight size={16} aria-hidden />
              </Link>
            </li>
            {sitePageLinks().map((page) => (
              <li key={page.path}>
                <Link href={page.path}>{page.title}</Link>
              </li>
            ))}
            <li>
              <a href="/rss.xml">
                RSS <Rss size={15} aria-hidden />
              </a>
            </li>
          </ul>
        </nav>
        <MagazineWordmark />
      </div>
    </footer>
  );
}

export function Magazine({
  children,
  home,
  reading,
  active,
}: {
  children: ReactNode;
  home?: boolean;
  reading?: boolean;
  active?: string;
}) {
  return (
    <>
      <MagazineHeader active={home ? '/' : active} />
      <ViewTransition
        enter="editorial-enter"
        exit="editorial-exit"
        update="none"
      >
        <main
          id="inhalt"
          tabIndex={-1}
          className={
            home
              ? 'home-page'
              : reading
                ? 'inner-page reading-page'
                : 'wrap inner-page'
          }
        >
          {children}
        </main>
      </ViewTransition>
      <MagazineFooter />
    </>
  );
}
