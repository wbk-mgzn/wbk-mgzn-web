'use client';

import { X } from 'lucide-react';
import { useId, useRef, type ReactNode } from 'react';

export function MenuOverlay({ children }: { children: ReactNode }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="menu-trigger"
        aria-haspopup="dialog"
        aria-controls={id}
        onClick={() => dialog.current?.showModal()}
      >
        <span className="menu-glyph" aria-hidden="true" />
        <span>Menü</span>
      </button>
      <dialog
        ref={dialog}
        id={id}
        className="menu-overlay"
        data-lenis-prevent
        aria-labelledby={id + '-title'}
        onClose={() => trigger.current?.focus()}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          if (event.target instanceof Element && event.target.closest('a')) {
            event.currentTarget.close();
          }
        }}
      >
        <div className="wrap menu-inner">
          <div className="menu-heading">
            <h2 className="eyebrow" id={id + '-title'}>
              Navigation
            </h2>
            <button
              type="button"
              className="icon-button"
              aria-label="Menü schließen"
              onClick={() => dialog.current?.close()}
            >
              <X size={25} aria-hidden />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
