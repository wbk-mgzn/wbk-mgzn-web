import type { ReactNode } from 'react';

// Adapted from React Bits FadeContent. See docs/react-bits-license.md.
// The mount-only fade uses CSS so the server-rendered headline stays available.
export function FadeContent({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  return <div className={`fade-content ${className}`}>{children}</div>;
}
