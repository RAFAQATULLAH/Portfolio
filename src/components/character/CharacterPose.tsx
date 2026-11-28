'use client';

import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';

export type CharacterPoseName =
  | 'hero-wave' | 'about-sitting' | 'skills-coding' | 'projects-pointing' | 'experience-walking'
  | 'testimonials-thumbsup' | 'blog-reading' | 'contact-phone' | 'footer-sleeping' | 'not-found-confused';

type PoseFileName = Exclude<CharacterPoseName, 'not-found-confused'>;
const poseFiles: Record<PoseFileName, string> = {
  'hero-wave': 'hero-wave.webp', 'about-sitting': 'about-sitting.webp', 'skills-coding': 'skills-coding.webp',
  'projects-pointing': 'projects-pointing.webp', 'experience-walking': 'experience-walking.webp',
  'testimonials-thumbsup': 'testimonials-thumbsup.webp', 'blog-reading': 'blog-reading.webp',
  'contact-phone': 'contact-phone.webp', 'footer-sleeping': 'footer-sleeping.webp',
};

interface CharacterPoseProps {
  pose: CharacterPoseName;
  side?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClass = { sm: 'w-24 sm:w-32', md: 'w-32 sm:w-44', lg: 'w-32 sm:w-52 md:w-72' } as const;

export function CharacterPose({ pose, side = 'right', size = 'md', className = '' }: CharacterPoseProps) {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [missing, setMissing] = useState(false);
  const filename = pose === 'not-found-confused' ? undefined : poseFiles[pose];
  const imageSizes = size === 'sm'
    ? '(max-width: 640px) 96px, 128px'
    : size === 'md'
      ? '(max-width: 640px) 128px, 176px'
      : '(max-width: 640px) 128px, (max-width: 768px) 208px, 288px';
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [8, -8]);

  if (!filename || missing) return null;

  return (
    <motion.div
      ref={ref} aria-hidden="true"
      className={`pointer-events-auto absolute bottom-0 ${side === 'left' ? 'left-3 sm:left-6' : 'right-3 sm:right-6'} ${sizeClass[size]} ${className}`}
      initial={{ opacity: 0, x: reducedMotion ? 0 : side === 'left' ? -28 : 28 }}
      whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      style={reducedMotion ? undefined : { y }}
      whileHover={reducedMotion ? undefined : { rotate: [0, -2, 2, 0], transition: { duration: 0.4 } }}
    >
      <motion.div animate={reducedMotion ? undefined : { y: [0, -7, 0] }} transition={reducedMotion ? undefined : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }} className="origin-bottom">
        <Image src={`/images/character/${filename}`} alt="" aria-hidden="true" width={640} height={760} sizes={imageSizes} priority={pose === 'hero-wave'} onError={() => setMissing(true)} className="h-auto w-full select-none object-contain drop-shadow-[0_18px_32px_rgb(var(--glow)/0.12)]" />
      </motion.div>
    </motion.div>
  );
}
