import Link from 'next/link';
import { Magazine } from '@/components/chrome';

export default function NotFound() {
  return (
    <Magazine>
      <div className="quiet-edition">
        <div className="quiet-copy">
          <p className="eyebrow">Seite nicht gefunden</p>
          <h1>Hier fehlt eine Seite.</h1>
          <p>Die Adresse hat sich möglicherweise geändert.</p>
          <Link className="button" href="/">
            Zur Startseite
          </Link>
        </div>
        <div className="quiet-art" aria-hidden="true">
          <span>404.</span>
        </div>
      </div>
    </Magazine>
  );
}
