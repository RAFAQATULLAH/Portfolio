'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { HTMLMotionProps } from 'motion/react';
import { hoverPreset } from '@/lib/motion';

export function Card({ className = '', ...props }: HTMLMotionProps<'article'>) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.article
      whileHover={reducedMotion ? undefined : hoverPreset}
      className={`rounded-card border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-[color,background-color,border-color,box-shadow] hover:border-accent hover:shadow-[0_12px_36px_rgb(var(--glow)/0.12)] sm:p-8 ${className}`}
      {...props}
    />
  );
}
