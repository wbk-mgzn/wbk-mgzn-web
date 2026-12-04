import Link from 'next/link';
import { ChevronDown, Menu, Search } from 'lucide-react';
import type { Category } from '@/lib/metovia/schema';
import { categoryPath } from '@/lib/site';
import { NavDisclosure } from './nav-disclosure';

function NavigationLinks({
  categories,
  editions,
  active,
}: {
  categories: Category[];
  editions: boolean;
  active?: string;
}) {
  return (
    <>
      <li>
        <Link
          href="/aktuell"
          aria-current={active === '/aktuell' ? 'page' : undefined}
        >
          Aktuell
        </Link>
      </li>
      {categories.map((category) => {
        const path = categoryPath(category.slug);
        return (
          <li key={category.id}>
            <Link
              href={path}
              aria-current={active === path ? 'page' : undefined}
            >
              {category.name}
            </Link>
          </li>
        );
      })}
      {editions && (
        <li>
          <Link
            href="/ausgaben"
            aria-current={active === '/ausgaben' ? 'page' : undefined}
          >
            Ausgaben
          </Link>
        </li>
      )}
    </>
  );
}

export function DesktopNavigation({
  categories,
  editions,
  active,
}: {
  categories: Category[];
  editions: boolean;
  active?: string;
}) {
  return (
    <nav className="desktop-nav" aria-label="Ressorts">
      <ul className="nav-links">
        <NavigationLinks
          categories={categories.slice(0, 4)}
          editions={editions}
          active={active}
        />
        {categories.length > 4 && (
          <li>
            <NavDisclosure
              label={
                <>
                  Weitere Ressorts <ChevronDown size={15} aria-hidden />
                </>
              }
            >
              <ul className="disclosure-panel">
                {categories.slice(4).map((category) => {
                  const path = categoryPath(category.slug);
                  return (
                    <li key={category.id}>
                      <Link
                        href={path}
                        aria-current={active === path ? 'page' : undefined}
                      >
                        {category.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </NavDisclosure>
          </li>
        )}
      </ul>
    </nav>
  );
}

export function MobileNavigation({
  categories,
  editions,
  active,
}: {
  categories: Category[];
  editions: boolean;
  active?: string;
}) {
  return (
    <nav className="mobile-nav" aria-label="Ressorts">
      <NavDisclosure
        label={
          <>
            <Menu size={19} aria-hidden /> Menü
          </>
        }
      >
        <ul className="disclosure-panel">
          <NavigationLinks
            categories={categories}
            editions={editions}
            active={active}
          />
        </ul>
      </NavDisclosure>
    </nav>
  );
}

export function SearchLink() {
  return (
    <Link className="search-link" href="/suche">
      <Search size={17} aria-hidden /> <span>Suche</span>
    </Link>
  );
}
