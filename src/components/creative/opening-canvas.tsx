'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';

const ChromeScene = dynamic(() => import('./chrome-scene'), { ssr: false });

export function OpeningCanvas() {
  const anchor = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => setReady(true), []);
  const markFailure = useCallback(() => {
    setReady(false);
    setEnabled(false);
  }, []);

  useEffect(() => {
    const node = anchor.current;
    if (!node) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let supported: boolean | undefined;
    const update = () => {
      if (motion.matches) {
        setEnabled(false);
        setReady(false);
        return;
      }
      if (supported === undefined) {
        const probe = document.createElement('canvas').getContext('webgl2');
        supported = Boolean(probe);
        probe?.getExtension('WEBGL_lose_context')?.loseContext();
      }
      setEnabled(supported);
    };
    let inView = false;
    const updateVisibility = () =>
      setVisible(
        inView && !document.hidden && !document.querySelector('dialog[open]'),
      );
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.12;
        updateVisibility();
      },
      { threshold: [0, 0.12] },
    );
    observer.observe(node);
    const dialogs = new MutationObserver(updateVisibility);
    for (const dialog of document.querySelectorAll('dialog')) {
      dialogs.observe(dialog, { attributes: true, attributeFilter: ['open'] });
    }
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', updateVisibility);
    update();
    return () => {
      observer.disconnect();
      dialogs.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  return (
    <div
      className="opening-visual"
      aria-hidden="true"
      ref={anchor}
      data-ready={ready}
    >
      <div className="opening-still" />
      {enabled && (
        <ChromeScene
          active={visible}
          onFrame={markReady}
          onFailure={markFailure}
        />
      )}
    </div>
  );
}
