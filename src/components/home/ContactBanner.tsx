'use client';

import { animate, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import type { ApiData } from '@/lib/api';
import { CharacterPose } from '@/components/character/CharacterPose';

type Profile = NonNullable<ApiData<'/api/profile'>>;

export function ContactBanner({ profile }: { profile: Profile }) {
  const reducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 16, mass: 0.45 });
  const springY = useSpring(y, { stiffness: 180, damping: 16, mass: 0.45 });

  function moveButton(event: React.PointerEvent<HTMLAnchorElement>): void {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * 0.12);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.12);
  }

  function resetButton(): void {
    if (reducedMotion) return;
    animate(x, 0, { duration: 0.45, type: 'spring', stiffness: 180, damping: 16 });
    animate(y, 0, { duration: 0.45, type: 'spring', stiffness: 180, damping: 16 });
  }

  return (
    <div className="rounded-card bg-gradient-to-br from-accent via-border to-accent p-px shadow-[0_20px_60px_rgb(var(--glow)/0.14)]">
      <div className="relative min-h-64 overflow-hidden rounded-[calc(1.25rem-1px)] bg-surface p-8 sm:p-12">
        <div className="relative z-10 max-w-2xl pr-20 sm:pr-32">
          <p className="font-mono text-label uppercase tracking-[0.18em] text-accent">Contact</p>
          <h3 className="mt-4 font-display text-heading font-semibold tracking-tight text-text">Have a project in mind?</h3>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">{profile.headline}</p>
          <motion.a
            href={profile.email ? `mailto:${profile.email}` : '/contact'}
            style={reducedMotion ? undefined : { x: springX, y: springY }}
            onPointerMove={moveButton}
            onPointerLeave={resetButton}
            whileTap={reducedMotion ? undefined : { scale: 0.97 }}
            className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl bg-accent px-6 py-4 text-sm font-semibold text-accent-foreground shadow-[0_8px_24px_rgb(var(--glow)/0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Start a conversation <span aria-hidden="true">↗</span>
          </motion.a>
        </div>
        <CharacterPose pose="contact-phone" side="right" size="md" className="right-0 sm:right-4" />
      </div>
    </div>
  );
}
