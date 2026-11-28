'use client';

import { motion, useReducedMotion, useScroll } from 'motion/react';
import { useRef } from 'react';
import type { ApiData } from '@/lib/api';
import { Card } from '@/components/primitives/Card';

type ExperienceList = NonNullable<ApiData<'/api/experience'>>;
type ExperienceItem = ExperienceList[number];

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
}

export function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 65%'] });

  return (
    <div ref={ref} className="relative space-y-4">
      <div aria-hidden="true" className="absolute bottom-8 left-[11px] top-8 w-px bg-border" />
      <motion.div aria-hidden="true" className="absolute left-[10px] top-8 w-0.5 origin-top bg-accent" style={reducedMotion ? { height: 'calc(100% - 4rem)' } : { scaleY: scrollYProgress, height: 'calc(100% - 4rem)' }} />
      {items.map((item) => (
        <article key={item.id} className="relative pl-10">
          <span aria-hidden="true" className="absolute left-0 top-8 z-10 size-6 rounded-full border-4 border-background bg-accent shadow-[0_0_18px_rgb(var(--glow)/0.35)]" />
          <Card className="p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
              <div>
                <h3 className="font-display text-title font-semibold text-text">{item.role}</h3>
                <p className="mt-2 text-sm font-medium text-accent">{item.company}{item.location ? ` · ${item.location}` : ''}</p>
              </div>
              <p className="shrink-0 font-mono text-xs text-muted">{formatDate(item.start_date)} — {item.end_date ? formatDate(item.end_date) : 'Present'}</p>
            </div>
            {item.description ? <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted">{item.description}</p> : null}
          </Card>
        </article>
      ))}
    </div>
  );
}
