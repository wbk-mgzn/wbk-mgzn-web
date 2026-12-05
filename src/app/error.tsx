'use client';

import Link from 'next/link';
import { MagazineWordmark } from '@/components/navigation/wordmark';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <header className="site-header">
        <div className="wrap header-layout">
          <MagazineWordmark />
        </div>
      </header>
      <main className="wrap inner-page" id="inhalt" tabIndex={-1}>
        <div className="empty-state" role="alert">
          <h1>Diese Seite ist gerade nicht erreichbar.</h1>
          <p>Bitte versuche es erneut oder kehre zur Startseite zurück.</p>
          <div className="pagination">
            <button type="button" className="button" onClick={reset}>
              Erneut versuchen
            </button>
            <Link className="button button-outline" href="/">
              Zur Startseite
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
