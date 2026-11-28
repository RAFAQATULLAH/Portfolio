'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

export function ProjectCover({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [-28, 28]);
  return (
    <div ref={ref} className="relative h-[42vh] min-h-72 max-h-[620px] overflow-hidden rounded-card border border-border bg-surface-2 sm:h-[56vh]">
      <motion.div style={reducedMotion ? undefined : { y }} className="absolute inset-0 scale-110">
        <Image src={src} alt={alt} fill priority unoptimized sizes="100vw" className="object-cover" />
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
    </div>
  );
}

export function ProjectGallery({ images, title }: { images: string[]; title: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const touchStart = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();
  const currentSrc = activeIndex === null ? null : images[activeIndex] ?? null;

  useEffect(() => {
    if (activeIndex === null) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowRight') setActiveIndex((index) => index === null ? null : (index + 1) % images.length);
      if (event.key === 'ArrowLeft') setActiveIndex((index) => index === null ? null : (index - 1 + images.length) % images.length);
      if (event.key === 'Tab') {
        const dialog = document.querySelector<HTMLElement>('[role="dialog"][aria-modal="true"]');
        const focusable = dialog?.querySelectorAll<HTMLElement>('button:not([disabled])');
        const first = focusable?.item(0);
        const last = focusable?.item((focusable.length ?? 1) - 1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = oldOverflow;
    };
  }, [activeIndex, images.length]);

  function closeLightbox(): void {
    setActiveIndex(null);
    requestAnimationFrame(() => lastTrigger.current?.focus());
  }

  function markFailed(src: string): void {
    setFailedImages((current) => new Set(current).add(src));
  }

  function moveBy(step: number): void {
    setActiveIndex((index) => index === null ? null : (index + step + images.length) % images.length);
  }

  return (
    <>
      {images.length > failedImages.size ? <section aria-label={`${title} image gallery`} className="mt-16">
        <h2 className="mb-6 font-display text-heading font-semibold text-text">Gallery</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((src, index) => failedImages.has(src) ? null : (
            <button key={`${src}-${index}`} type="button" aria-label={`Open image ${index + 1} of ${images.length}`} onClick={(event) => { lastTrigger.current = event.currentTarget; setActiveIndex(index); }} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              <Image src={src} alt={`${title}, gallery image ${index + 1}`} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" onError={() => markFailed(src)} className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="sr-only">Open in image viewer</span>
            </button>
          ))}
        </div>
      </section> : null}

      <AnimatePresence>
        {currentSrc ? (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center bg-background/95 p-4 backdrop-blur-xl sm:p-10" role="dialog" aria-modal="true" aria-label={`${title} image viewer`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(event) => { if (event.target === event.currentTarget) closeLightbox(); }} onTouchStart={(event) => { touchStart.current = event.changedTouches[0]?.clientX ?? null; }} onTouchEnd={(event) => { const start = touchStart.current; const end = event.changedTouches[0]?.clientX; if (start !== null && end !== undefined && Math.abs(end - start) > 48) moveBy(end < start ? 1 : -1); touchStart.current = null; }}>
            <button ref={closeButton} type="button" aria-label="Close image viewer" onClick={closeLightbox} className="absolute right-4 top-4 z-10 inline-flex size-12 items-center justify-center rounded-full border border-border bg-surface text-text focus-visible:outline-2 focus-visible:outline-accent"><CloseIcon /></button>
            {images.length > 1 ? <button type="button" aria-label="Previous image" onClick={() => moveBy(-1)} className="absolute left-3 z-10 inline-flex size-12 items-center justify-center rounded-full border border-border bg-surface text-text focus-visible:outline-2 focus-visible:outline-accent sm:left-8"><ArrowIcon direction="left" /></button> : null}
            <motion.figure key={currentSrc} initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative h-[75vh] w-full max-w-6xl">
              <Image src={currentSrc} alt={`${title}, gallery image ${(activeIndex ?? 0) + 1}`} fill unoptimized priority sizes="100vw" className="object-contain" />
              <figcaption className="absolute inset-x-0 -bottom-8 text-center font-mono text-xs text-muted">{(activeIndex ?? 0) + 1} / {images.length}</figcaption>
            </motion.figure>
            {images.length > 1 ? <button type="button" aria-label="Next image" onClick={() => moveBy(1)} className="absolute right-3 z-10 inline-flex size-12 items-center justify-center rounded-full border border-border bg-surface text-text focus-visible:outline-2 focus-visible:outline-accent sm:right-8"><ArrowIcon direction="right" /></button> : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={direction === 'left' ? 'M19 12H5m6 6-6-6 6-6' : 'M5 12h14m-6-6 6 6-6 6'} /></svg>;
}

function CloseIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}
