import Link from 'next/link';

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      {children && <div>{children}</div>}
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="page-loading" role="status">
      <span className="sr-only">Inhalte werden geladen</span>
      <div aria-hidden />
      <div aria-hidden />
      <div aria-hidden />
    </div>
  );
}

export function ContentNotice({
  title = 'Das Magazin ist gerade nicht erreichbar.',
}: {
  title?: string;
}) {
  return (
    <div className="empty-state" role="status">
      <h1>{title}</h1>
      <p>Bitte versuche es in ein paar Minuten erneut.</p>
    </div>
  );
}

export function ExpiredPage({ path }: { path: string }) {
  return (
    <EmptyState title="Diese Seite ist abgelaufen.">
      <Link className="button" href={path}>
        Zur ersten Seite
      </Link>
    </EmptyState>
  );
}
