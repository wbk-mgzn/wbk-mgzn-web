'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion, useSpring } from 'motion/react';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

function attachSequence(section: HTMLElement) {
  const viewport = section.querySelector<HTMLElement>('.sequence-viewport');
  const track = section.querySelector<HTMLElement>('.sequence-track');
  if (!viewport || !track) return;
  const distance = () => Math.max(track.scrollWidth - viewport.clientWidth, 0);
  if (!distance()) return;
  const counter = section.querySelector<HTMLElement>('[data-sequence-count]');
  section.dataset.pinned = 'true';
  const measure = () =>
    section.style.setProperty('--sequence-travel', distance() + 'px');
  measure();
  const tween = gsap.fromTo(
    track,
    { x: 0 },
    {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + distance(),
        scrub: true,
        invalidateOnRefresh: true,
        onRefreshInit: measure,
        onUpdate: ({ progress }) => {
          if (!counter) return;
          const label = String(
            1 + Math.round(progress * (track.children.length - 1)),
          ).padStart(2, '0');
          if (counter.textContent !== label) counter.textContent = label;
        },
      },
    },
  );
  const revealFocus = (event: FocusEvent) => {
    if (!(event.target instanceof HTMLElement)) return;
    const card = event.target.closest<HTMLElement>('.article-card');
    const trigger = tween.scrollTrigger;
    if (!card || !trigger) return;
    viewport.scrollLeft = 0;
    const x = gsap.utils.clamp(
      0,
      distance(),
      card.getBoundingClientRect().left - track.getBoundingClientRect().left,
    );
    trigger.scroll(trigger.start + x);
  };
  viewport.addEventListener('focusin', revealFocus);
  return () => {
    viewport.removeEventListener('focusin', revealFocus);
    delete section.dataset.pinned;
    section.style.removeProperty('--sequence-travel');
  };
}

export default function MotionLayer() {
  const cursor = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 420, damping: 38 });
  const y = useSpring(0, { stiffness: 420, damping: 38 });

  useEffect(() => {
    const page = document.querySelector('.home-page');
    if (!page) return;

    const animation = gsap.matchMedia();
    const updateScroll = () => ScrollTrigger.update();
    const lenis = new Lenis({
      autoRaf: false,
      anchors: false,
      smoothWheel: true,
      syncTouch: false,
    });
    lenis.on('scroll', updateScroll);
    const tick = (seconds: number) => lenis.raf(seconds * 1000);
    gsap.ticker.add(tick);

    // Streamed Metovia sections may arrive after the opening has hydrated.
    const editorial = page.querySelector('.home-editorial');
    const registerContent = () => {
      animation.add('(min-width: 1050px) and (min-height: 700px)', () => {
        const section = page.querySelector<HTMLElement>('[data-sequence]');
        return section ? attachSequence(section) : undefined;
      });
      animation.add('(min-width: 680px)', () => {
        const marquee = page.querySelector<HTMLElement>('[data-marquee]');
        if (!marquee) return;
        // React Bits ScrollVelocity adapted to a bounded, scroll-only offset.
        gsap.fromTo(
          marquee,
          { xPercent: -3 },
          {
            xPercent: -29,
            ease: 'none',
            scrollTrigger: {
              trigger: marquee.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.45,
            },
          },
        );
        for (const cover of page.querySelectorAll('.feature-cover img')) {
          gsap.fromTo(
            cover,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: 'none',
              scrollTrigger: {
                trigger: cover.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        }
      });
      ScrollTrigger.refresh();
    };
    const registerWhenReady = () => {
      if (!editorial?.querySelector('.featured-article')) return;
      streamed.disconnect();
      registerContent();
    };
    const streamed = new MutationObserver(registerWhenReady);
    if (editorial) streamed.observe(editorial, { childList: true });
    registerWhenReady();

    let magnet: HTMLElement | null = null;
    const resetMagnet = () => {
      magnet?.style.removeProperty('--magnet-x');
      magnet?.style.removeProperty('--magnet-y');
      magnet = null;
    };
    const hide = () => {
      if (cursor.current) cursor.current.dataset.visible = 'false';
      resetMagnet();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !(event.target instanceof Element))
        return hide();
      const action = event.target.closest<HTMLElement>('[data-cursor]');
      if (cursor.current && action) {
        x.set(event.clientX);
        y.set(event.clientY);
        cursor.current.textContent = action.dataset.cursor ?? '';
        cursor.current.dataset.visible = 'true';
      } else if (cursor.current) cursor.current.dataset.visible = 'false';

      const target = event.target.closest<HTMLElement>('[data-magnet]');
      if (target !== magnet) resetMagnet();
      if (!target) return;
      magnet = target;
      // React Bits Magnet, scoped to the label. The actual hitbox remains fixed.
      const bounds = target.getBoundingClientRect();
      target.style.setProperty(
        '--magnet-x',
        (event.clientX - bounds.left - bounds.width / 2) * 0.16 + 'px',
      );
      target.style.setProperty(
        '--magnet-y',
        (event.clientY - bounds.top - bounds.height / 2) * 0.22 + 'px',
      );
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      streamed.disconnect();
      animation.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', hide);
      resetMagnet();
    };
  }, [x, y]);

  return (
    <motion.div
      ref={cursor}
      className="creative-cursor"
      style={{ x, y }}
      aria-hidden="true"
    />
  );
}
