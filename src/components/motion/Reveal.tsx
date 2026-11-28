'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { Variants } from 'motion/react';
import type { ReactNode } from 'react';
import { fadeIn, standardDuration, standardEase } from '@/lib/motion';

export type RevealDirection = 'up' | 'down' | 'left' | 'right';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  direction?: RevealDirection;
  className?: string;
}

export function Reveal({ children, delay = 0, direction = 'up', className }: RevealProps) {
  const reducedMotion = useReducedMotion();
  const variants: Variants = reducedMotion
    ? fadeIn
    : direction === 'up'
      ? { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: standardDuration, delay, ease: standardEase } } }
      : direction === 'down'
        ? { hidden: { opacity: 0, y: -24 }, show: { opacity: 1, y: 0, transition: { duration: standardDuration, delay, ease: standardEase } } }
        : direction === 'left'
          ? { hidden: { opacity: 0, x: 24 }, show: { opacity: 1, x: 0, transition: { duration: standardDuration, delay, ease: standardEase } } }
          : { hidden: { opacity: 0, x: -24 }, show: { opacity: 1, x: 0, transition: { duration: standardDuration, delay, ease: standardEase } } };

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.18 }}
      transition={reducedMotion ? { delay } : undefined}
    >
      {children}
    </motion.div>
  );
}
