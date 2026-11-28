import type { MotionProps, Transition, Variants } from 'motion/react';

export const standardEase = [0.22, 1, 0.36, 1] as const;
export const standardDuration = 0.55;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: standardDuration, ease: standardEase } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: standardDuration, ease: standardEase } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: { opacity: 1, scale: 1, transition: { duration: standardDuration, ease: standardEase } },
};

export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
};

export const hoverPreset: MotionProps['whileHover'] = {
  y: -3,
  transition: { duration: 0.22, ease: standardEase },
};

export const tapPreset: MotionProps['whileTap'] = { scale: 0.97 };

export const routeTransition: Transition = {
  duration: 0.36,
  ease: standardEase,
};
