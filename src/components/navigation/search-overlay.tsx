'use client';

import { Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRef, type ReactNode } from 'react';

export function SearchOverlay({
  children,
  active,
}: {
  children: ReactNode;
  active: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);

  return (
    <>
      <Link
        ref={trigger}
        className="search-link"
        href="/suche"
        aria-current={active ? 'page' : undefined}
        aria-haspopup="dialog"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          const overlay = dialog.current;
          if (!overlay?.showModal) return;
          event.preventDefault();
          overlay.showModal();
          overlay.querySelector('input')?.focus();
        }}
      >
        <Search size={20} aria-hidden /> <span>Suche</span>
      </Link>
      <dialog
        ref={dialog}
        className="search-overlay"
        data-lenis-prevent
        aria-labelledby="magazine-search-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => trigger.current?.focus()}
      >
        <div className="search-overlay-inner">
          <div className="search-overlay-heading">
            <h2 id="magazine-search-title">Magazin durchsuchen</h2>
            <button
              type="button"
              className="icon-button"
              aria-label="Suche schließen"
              onClick={() => dialog.current?.close()}
            >
              <X size={23} aria-hidden />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
