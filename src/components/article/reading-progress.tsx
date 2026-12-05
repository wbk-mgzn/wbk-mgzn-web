'use client';

import { useEffect, useRef } from 'react';

export function ReadingProgress({ articleId }: { articleId: string }) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = document.getElementById(articleId);
    const indicator = bar.current;
    if (!article || !indicator) return;
    const header = document.querySelector('.site-header');
    let frame = 0;

    function update() {
      frame = 0;
      if (!article || !indicator) return;
      const { top, height } = article.getBoundingClientRect();
      const headerHeight = header?.clientHeight ?? 0;
      const distance = Math.max(height - window.innerHeight + headerHeight, 1);
      const progress = Math.min(
        1,
        Math.max(0, (headerHeight - top) / distance),
      );
      indicator.style.transform = `scaleX(${progress})`;
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(article);
    if (header) observer.observe(header);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      cancelAnimationFrame(frame);
    };
  }, [articleId]);

  return <div ref={bar} className="reading-progress" aria-hidden="true" />;
}
