'use client';

import Link from 'next/link';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap inner-page" id="inhalt">
      <Link href="/" className="masthead">
        WBK MGZN<span className="masthead-dot">.</span>
      </Link>
      <div className="empty-state" role="alert">
        <h1>Diese Seite ist gerade nicht erreichbar.</h1>
        <p>Bitte versuche es erneut oder kehre zur Startseite zurück.</p>
        <button type="button" className="button" onClick={reset}>
          Erneut versuchen
        </button>
      </div>
    </main>
  );
}
