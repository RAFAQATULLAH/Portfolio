'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CharacterPose } from '@/components/character/CharacterPose';
import { Badge } from '@/components/primitives/Badge';
import { Container } from '@/components/primitives/Container';
import { standardEase } from '@/lib/motion';
import { fadeIn } from '@/lib/motion';
import type { ApiData } from '@/lib/api';

type Profile = NonNullable<ApiData<'/api/profile'>>;

const heroContainer = {
  hidden: {},
  show: { transition: { delayChildren: 0.12, staggerChildren: 0.1 } },
};

const heroItem = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: standardEase } },
};

function RotatingHeadline({ headline }: { headline: string }) {
  const reducedMotion = useReducedMotion();
  const phrases = headline.split('|').map((phrase) => phrase.trim()).filter(Boolean);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reducedMotion || phrases.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % phrases.length), 3200);
    return () => window.clearInterval(timer);
  }, [phrases.length, reducedMotion]);

  if (phrases.length < 2) return <span>{phrases[0] ?? headline}</span>;

  return (
    <span className="relative inline-grid min-h-[1.3em] align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={reducedMotion ? 'static' : active}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: reducedMotion ? 0 : 0.35, ease: standardEase }}
          className="col-start-1 row-start-1"
        >
          {reducedMotion ? phrases[0] : phrases[active]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function ArrowIcon({ direction = 'right' }: { direction?: 'right' | 'down' }) {
  return direction === 'right' ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14m-6-6 6 6 6-6" />
    </svg>
  );
}

function HeroPhoto({ profile }: { profile: Profile }) {
  const reducedMotion = useReducedMotion();
  const [photoFailed, setPhotoFailed] = useState(false);
  const initials = profile.full_name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('');

  return (
    <figure className="relative mx-auto min-h-[400px] w-full max-w-[440px] sm:min-h-[500px]" aria-label={`${profile.full_name} portrait`}>
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, rotate: 2 }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.75, delay: 0.28, ease: standardEase }}
        className="absolute right-3 top-8 aspect-[4/5] w-[72%] max-w-[360px] rounded-[2rem] bg-gradient-to-br from-accent via-accent-soft to-accent p-1 shadow-[0_24px_80px_rgb(var(--glow)/0.18)] sm:right-4 sm:top-4"
      >
        <div className="relative h-full w-full overflow-hidden rounded-[1.8rem] border border-border bg-surface-2">
          {profile.avatar_url && !photoFailed ? (
            <Image
              src={profile.avatar_url}
              alt={profile.full_name}
              fill
              priority
              unoptimized
              sizes="(max-width: 640px) 64vw, 340px"
              onError={() => setPhotoFailed(true)}
              className="object-cover"
            />
          ) : (
            <div aria-hidden="true" className="flex h-full items-center justify-center bg-accent-soft font-display text-display font-semibold text-accent">
              {initials}
            </div>
          )}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background/60 to-transparent" />
        </div>
      </motion.div>

      {!reducedMotion ? (
        <>
          <motion.span aria-hidden="true" animate={{ y: [0, -8, 0], rotate: [0, 12, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} className="absolute right-1 top-14 size-4 rounded-md bg-accent shadow-[0_0_24px_rgb(var(--glow)/0.45)] sm:right-0" />
          <motion.span aria-hidden="true" animate={{ y: [0, 7, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }} className="absolute right-[78%] top-32 size-2 rounded-full bg-accent" />
          <motion.span aria-hidden="true" animate={{ scale: [1, 1.25, 1], opacity: [0.45, 1, 0.45] }} transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }} className="absolute right-12 top-2 text-xl text-accent">✦</motion.span>
        </>
      ) : null}

      <CharacterPose pose="hero-wave" side="left" size="lg" className="-left-2 sm:left-0" />
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75, y: 8 }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : 0.85, ease: standardEase }}
        className="absolute left-5 top-1 z-20 rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-medium text-text shadow-[var(--shadow-soft)] sm:left-0 sm:top-0"
      >
        <span className="whitespace-nowrap">Hi, I&apos;m {profile.full_name}</span>
        <span aria-hidden="true" className="absolute -bottom-1.5 left-6 size-3 rotate-45 border-b border-r border-border bg-surface" />
      </motion.div>
    </figure>
  );
}

export function HomeHero({ profile }: { profile: Profile }) {
  const reducedMotion = useReducedMotion();
  const headline = profile.headline.trim();

  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-36">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <motion.div variants={reducedMotion ? fadeIn : heroContainer} initial="hidden" animate="show" className="relative z-10">
            {profile.location ? <motion.div variants={reducedMotion ? fadeIn : heroItem}><Badge>{profile.location}</Badge></motion.div> : null}
            <motion.p variants={reducedMotion ? fadeIn : heroItem} className="mt-8 font-mono text-label uppercase tracking-[0.18em] text-accent">Hello, I&apos;m</motion.p>
            <motion.h1 variants={reducedMotion ? fadeIn : heroItem} className="mt-4 font-display text-display font-semibold leading-[1.02] tracking-tight text-text">
              {profile.full_name}
            </motion.h1>
            {headline ? <motion.p variants={reducedMotion ? fadeIn : heroItem} className="mt-6 min-h-8 font-display text-title font-medium text-muted sm:text-heading"><RotatingHeadline headline={headline} /></motion.p> : null}
            {profile.bio ? <motion.p variants={reducedMotion ? fadeIn : heroItem} className="mt-6 max-w-xl text-body leading-7 text-muted sm:text-lg sm:leading-8">{profile.bio}</motion.p> : null}

            <motion.div variants={reducedMotion ? fadeIn : heroItem} className="mt-8 flex flex-wrap gap-4">
              <motion.a href="#projects" whileHover={reducedMotion ? undefined : { y: -3 }} whileTap={reducedMotion ? undefined : { scale: 0.97 }} className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-accent px-6 py-4 text-sm font-semibold text-accent-foreground shadow-[0_8px_24px_rgb(var(--glow)/0.2)] transition-shadow hover:shadow-[0_10px_32px_rgb(var(--glow)/0.32)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                View Projects <ArrowIcon />
              </motion.a>
              {profile.resume_url ? (
                <motion.a href={profile.resume_url} target="_blank" rel="noreferrer" whileHover={reducedMotion ? undefined : { y: -3 }} whileTap={reducedMotion ? undefined : { scale: 0.97 }} className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-border bg-surface px-6 py-4 text-sm font-semibold text-text transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                  Download Resume <ArrowIcon />
                </motion.a>
              ) : null}
              <motion.a href="#contact" whileHover={reducedMotion ? undefined : { y: -3 }} whileTap={reducedMotion ? undefined : { scale: 0.97 }} className="inline-flex min-h-12 items-center gap-3 rounded-xl px-4 py-4 text-sm font-semibold text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                Contact <ArrowIcon />
              </motion.a>
            </motion.div>
          </motion.div>

          <HeroPhoto profile={profile} />
        </div>
        <motion.a href="#projects" className="mx-auto mt-8 flex w-fit flex-col items-center gap-3 text-xs font-mono uppercase tracking-[0.16em] text-muted lg:mt-0" animate={reducedMotion ? undefined : { y: [0, 6, 0] }} transition={reducedMotion ? undefined : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
          Scroll <ArrowIcon direction="down" />
        </motion.a>
      </Container>
    </section>
  );
}
