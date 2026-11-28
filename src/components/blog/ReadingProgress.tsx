'use client';

import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const reducedMotion = useReducedMotion();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  return <motion.div aria-hidden="true" className="fixed inset-x-0 top-[72px] z-40 h-1 origin-left bg-accent" style={{ scaleX: reducedMotion ? 1 : progress }} />;
}
