import { ArrowDown } from 'lucide-react';
import { OpeningCanvas } from './opening-canvas';

export function DigitalOpening() {
  // SplitText-style stagger for the fixed, decorative wordmark.
  const letters = 'WBK MGZN.'.split('').map((character, i) => (
    <span
      key={i}
      style={{ animationDelay: i * 34 + 'ms' }}
      className={character === '.' ? 'masthead-dot' : undefined}
    >
      {character === ' ' ? '\u00a0' : character}
    </span>
  ));
  return (
    <section className="digital-opening" aria-label="WBK MGZN">
      <div className="opening-grid wrap" aria-hidden="true" />
      <p className="opening-wordmark" aria-hidden="true">
        {letters}
      </p>
      <OpeningCanvas />
      <p className="opening-wordmark opening-outline" aria-hidden="true">
        {letters}
      </p>
      <div className="opening-bottom wrap">
        <span className="eyebrow">Das digitale WBK Magazin</span>
        <a href="#leitartikel" className="opening-scroll">
          <ArrowDown size={18} aria-hidden /> Zum Magazin
        </a>
      </div>
    </section>
  );
}
