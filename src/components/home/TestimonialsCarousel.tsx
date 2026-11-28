'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { ApiData } from '@/lib/api';
import { Card } from '@/components/primitives/Card';

type TestimonialList = NonNullable<ApiData<'/api/testimonials'>>;
type Testimonial = TestimonialList[number];

function TestimonialAvatar({ item }: { item: Testimonial }) {
  const [failed, setFailed] = useState(false);
  if (item.avatar_url && !failed) {
    return <Image src={item.avatar_url} alt="" width={48} height={48} unoptimized onError={() => setFailed(true)} className="size-12 rounded-full border border-border object-cover" />;
  }
  return <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full bg-accent-soft font-display font-semibold text-accent">{item.name.slice(0, 1)}</span>;
}

export function TestimonialsCarousel({ items }: { items: Testimonial[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reducedMotion || items.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % items.length), 6000);
    return () => window.clearInterval(timer);
  }, [items.length, paused, reducedMotion]);

  function move(step: number): void {
    setActive((current) => (current + step + items.length) % items.length);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    }
  }

  const current = items[active];
  return (
    <section
      aria-label="Testimonials"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
      className="outline-none focus-visible:rounded-card focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Card className="min-h-72 p-6 sm:p-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: reducedMotion ? 0 : 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reducedMotion ? 0 : -16 }}
            transition={{ duration: reducedMotion ? 0 : 0.3 }}
            aria-live={paused ? 'polite' : 'off'}
            aria-atomic="true"
            role="group"
            aria-roledescription="slide"
            aria-label={`${active + 1} of ${items.length}`}
          >
            <span aria-hidden="true" className="font-display text-5xl leading-none text-accent">“</span>
            <blockquote className="mt-3 max-w-3xl font-display text-xl leading-8 text-text sm:text-2xl sm:leading-9">{current.quote}</blockquote>
            <div className="mt-8 flex items-center gap-4">
              <TestimonialAvatar item={current} />
              <div>
                <p className="font-semibold text-text">{current.name}</p>
                <p className="mt-1 text-sm text-muted">{current.role}{current.company ? ` · ${current.company}` : ''}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        {items.length > 1 ? (
          <div className="mt-8 flex items-center justify-between gap-6">
            <div className="flex gap-2" aria-label="Choose a testimonial">
              {items.map((item, index) => <button key={item.id} type="button" aria-label={`Show testimonial ${index + 1} of ${items.length}`} aria-current={index === active ? 'true' : undefined} onClick={() => setActive(index)} className={`flex h-3 w-8 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${index === active ? 'bg-accent-soft' : 'bg-transparent'}`}><span aria-hidden="true" className={`h-2.5 w-8 origin-left rounded-full transition-transform ${index === active ? 'scale-x-100 bg-accent' : 'scale-x-[0.3125] bg-border group-hover:bg-muted'}`} /></button>)}
            </div>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous testimonial" onClick={() => move(-1)} className="inline-flex size-12 items-center justify-center rounded-full border border-border bg-surface text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"><Arrow direction="left" /></button>
              <button type="button" aria-label="Next testimonial" onClick={() => move(1)} className="inline-flex size-12 items-center justify-center rounded-full border border-border bg-surface text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"><Arrow direction="right" /></button>
            </div>
          </div>
        ) : null}
      </Card>
    </section>
  );
}

function Arrow({ direction }: { direction: 'left' | 'right' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={direction === 'left' ? 'M19 12H5m6 6-6-6 6-6' : 'M5 12h14m-6-6 6 6-6 6'} /></svg>;
}
