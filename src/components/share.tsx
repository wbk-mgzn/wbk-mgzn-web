'use client';

import { useState } from 'react';
import { Copy, Mail, Share2 } from 'lucide-react';

export function Share({ title, url }: { title: string; url: string }) {
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Link kopiert');
    } catch {
      setMessage('Link kann aus dem Textfeld kopiert werden.');
    }
  }
  return (
    <details className="share nav-disclosure">
      <summary>
        <Share2 size={16} aria-hidden /> Teilen
      </summary>
      <div className="disclosure-panel">
        <label htmlFor="share-url">Artikellink</label>
        <input
          id="share-url"
          type="url"
          value={url}
          readOnly
          onFocus={(event) => event.target.select()}
        />
        <button type="button" onClick={copy}>
          <Copy size={16} aria-hidden /> Link kopieren
        </button>
        <a
          href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}
        >
          <Mail size={16} aria-hidden /> Per E-Mail teilen
        </a>
        <span aria-live="polite">{message}</span>
      </div>
    </details>
  );
}
