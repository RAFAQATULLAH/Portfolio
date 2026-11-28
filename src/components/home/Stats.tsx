'use client';

import { animate, useInView, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { standardEase } from '@/lib/motion';

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reducedMotion = useReducedMotion();
  const count = useMotionValue(0);
  const [display, setDisplay] = useState(0);
  useMotionValueEvent(count, 'change', (current) => setDisplay(Math.round(current)));

  useEffect(() => {
    if (!inView) return;
    const controls = animate(count, value, { duration: reducedMotion ? 0 : 1.1, ease: standardEase });
    return controls.stop;
  }, [count, inView, reducedMotion, value]);

  return <span ref={ref}>{display}{suffix}</span>;
}

export function Stats({ years, projects, roles }: { years: number | null; projects: number | null; roles: number | null }) {
  const items = [
    ...(years !== null ? [{ value: years, suffix: '+', label: 'Years experience' }] : []),
    ...(projects !== null ? [{ value: projects, suffix: '+', label: 'Published projects' }] : []),
    ...(roles !== null ? [{ value: roles, suffix: '', label: 'Experience roles' }] : []),
  ];

  if (items.length === 0) return null;

  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-card border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
          <dt className="sr-only">{item.label}</dt>
          <dd className="font-display text-3xl font-semibold tabular-nums text-accent"><CountUp value={item.value} suffix={item.suffix} /></dd>
          <p className="mt-2 text-sm leading-5 text-muted">{item.label}</p>
        </div>
      ))}
    </dl>
  );
}
