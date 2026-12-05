import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { categoryPath } from '@/lib/site';
import type { Category } from '@/lib/metovia/schema';

export function NavigationLinks({
  categories = [],
  editions = false,
  active,
}: {
  categories?: Category[];
  editions?: boolean;
  active?: string;
}) {
  const links = [
    { href: '/', label: 'Startseite' },
    { href: '/aktuell', label: 'Aktuell' },
    ...categories.map(({ slug, name }) => ({
      href: categoryPath(slug),
      label: name,
    })),
    ...(editions ? [{ href: '/ausgaben', label: 'Ausgaben' }] : []),
  ];

  return (
    <nav aria-label="Ressorts">
      <ul className="menu-links">
        {links.map(({ href, label }, index) => (
          <li
            key={href}
            style={{ '--item': Math.min(index, 9) } as CSSProperties}
          >
            <Link
              href={href}
              prefetch={false}
              aria-current={active === href ? 'page' : undefined}
            >
              {label}
              <ArrowUpRight size={25} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
