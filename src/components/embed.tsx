'use client';

import { useState } from 'react';

export function ExternalEmbed({
  frame,
  url,
  title,
}: {
  frame: string | null;
  url: string;
  title: string;
}) {
  const [active, setActive] = useState(false);
  return (
    <figure className="external-embed">
      {active && frame ? (
        <iframe
          src={frame}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          allow="fullscreen; encrypted-media; picture-in-picture"
        />
      ) : (
        <div className="embed-placeholder">
          <p>{title}</p>
          {frame && (
            <>
              <p>
                Beim Laden wird eine Verbindung zum externen Anbieter
                hergestellt.
              </p>
              <button
                type="button"
                className="button"
                onClick={() => setActive(true)}
              >
                Externen Inhalt laden
              </button>
            </>
          )}
          <a href={url} target="_blank" rel="noopener noreferrer">
            Beim Anbieter öffnen
          </a>
        </div>
      )}
    </figure>
  );
}
