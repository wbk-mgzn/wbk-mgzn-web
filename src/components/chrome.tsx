import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import { Rss } from 'lucide-react';
import { metovia } from '@/lib/metovia/client';
import { availableEditions } from '@/lib/editorial';
import { sitePageLinks } from '@/lib/site-pages';
import { DesktopNavigation, MobileNavigation, SearchLink } from './navigation';

export function Masthead({ large = false }: { large?: boolean }) {
  return (
    <Link
      href="/"
      className={large ? 'masthead masthead-large' : 'masthead'}
      aria-label="WBK MGZN – Startseite"
    >
      <span aria-hidden>
        WBK<span className="masthead-gap"> </span>MGZN
        <span className="masthead-dot">.</span>
      </span>
    </Link>
  );
}

function Navigation({
  categories = [],
  editions = false,
  active,
}: {
  categories?: Awaited<ReturnType<typeof metovia.categories>>;
  editions?: boolean;
  active?: string;
}) {
  return (
    <div className="navigation">
      <DesktopNavigation
        categories={categories}
        editions={editions}
        active={active}
      />
      <MobileNavigation
        categories={categories}
        editions={editions}
        active={active}
      />
      <SearchLink />
    </div>
  );
}

async function DynamicNavigation({ active }: { active?: string }) {
  const [categories, editions] = await Promise.allSettled([
    metovia.categories(),
    availableEditions(),
  ]);
  return (
    <Navigation
      active={active}
      categories={categories.status === 'fulfilled' ? categories.value : []}
      editions={editions.status === 'fulfilled' && editions.value}
    />
  );
}

export function Header({ home, active }: { home?: boolean; active?: string }) {
  return (
    <header className={home ? 'site-header home-header' : 'site-header'}>
      <div className="wrap">
        {home && (
          <div className="masthead-band">
            <span>Das WBK Magazin</span>
            <span>Digitalausgabe</span>
          </div>
        )}
        <div className="header-layout">
          <Masthead large={home} />
          <Suspense fallback={<Navigation active={active} />}>
            <DynamicNavigation active={active} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const pages = sitePageLinks();
  return (
    <footer className="site-footer">
      <div className="wrap footer-layout">
        <Masthead />
        <nav aria-label="Weitere Seiten">
          <ul>
            {pages.map((page) => (
              <li key={page.path}>
                <Link href={page.path}>{page.title}</Link>
              </li>
            ))}
            <li>
              <a href="/rss.xml">
                <Rss size={15} aria-hidden /> RSS
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}

export function Magazine({
  children,
  home,
  active,
}: {
  children: ReactNode;
  home?: boolean;
  active?: string;
}) {
  return (
    <>
      <Header home={home} active={active} />
      <main
        id="inhalt"
        tabIndex={-1}
        className={home ? 'wrap home-page' : 'wrap inner-page'}
      >
        {children}
      </main>
      <Footer />
    </>
  );
}
