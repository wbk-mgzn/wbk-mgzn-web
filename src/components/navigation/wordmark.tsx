import Link from 'next/link';

export function MagazineWordmark() {
  return (
    <Link href="/" className="masthead" aria-label="WBK MGZN – Startseite">
      <span aria-hidden="true">
        WBK MGZN<span className="masthead-dot">.</span>
      </span>
    </Link>
  );
}
