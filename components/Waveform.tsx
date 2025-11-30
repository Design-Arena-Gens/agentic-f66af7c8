'use client';

import { useEffect, useMemo, useRef } from 'react';
import styles from './Waveform.module.css';

type WaveformProps = {
  active: boolean;
  color: string;
};

export default function Waveform({ active, color }: WaveformProps) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const bars = useMemo(() => Array.from({ length: 18 }), []);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const update = () => {
      Array.from(el.children).forEach((child) => {
        const height = active ? 20 + Math.random() * 60 : 14;
        (child as HTMLElement).style.setProperty('--bar-height', `${height}px`);
        (child as HTMLElement).style.setProperty('--bar-color', color);
      });
    };
    update();
    if (active) {
      intervalRef.current = setInterval(update, 120);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [active, color]);

  return (
    <div ref={containerRef} className={styles.wave}>
      {bars.map((_, index) => (
        <span key={index} className={styles.bar} />
      ))}
    </div>
  );
}
