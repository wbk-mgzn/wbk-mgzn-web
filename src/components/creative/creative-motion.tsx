'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const MotionLayer = dynamic(() => import('./motion-layer'), { ssr: false });

export function CreativeMotion() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const preference = matchMedia(
      '(prefers-reduced-motion: no-preference) and (pointer: fine)',
    );
    const update = () => setEnabled(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  return enabled ? <MotionLayer /> : null;
}
