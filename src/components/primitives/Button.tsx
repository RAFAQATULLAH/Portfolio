'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { HTMLMotionProps } from 'motion/react';
import type { ReactNode } from 'react';
import { hoverPreset, tapPreset } from '@/lib/motion';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'whileHover' | 'whileTap'> {
  variant?: 'primary' | 'ghost';
  children: ReactNode;
}

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  const reducedMotion = useReducedMotion();
  const appearance = variant === 'primary'
    ? 'bg-accent text-accent-foreground shadow-[0_8px_24px_rgb(var(--glow)/0.2)] hover:shadow-[0_10px_32px_rgb(var(--glow)/0.32)]'
    : 'border border-border bg-surface text-text hover:border-accent hover:bg-accent-soft hover:text-accent';

  return (
    <motion.button
      whileHover={reducedMotion ? undefined : hoverPreset}
      whileTap={reducedMotion ? undefined : tapPreset}
      className={`inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${appearance} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
