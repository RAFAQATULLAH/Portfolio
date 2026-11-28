'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import type { ApiData } from '@/lib/api';
import { Badge } from '@/components/primitives/Badge';
import { Card } from '@/components/primitives/Card';
import { Reveal } from '@/components/motion/Reveal';

type Project = NonNullable<ApiData<'/api/projects'>>['items'][number];

function Arrow() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
}

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const reducedMotion = useReducedMotion();
  const [coverFailed, setCoverFailed] = useState(false);
  return (
    <Reveal delay={index * 0.08}>
      <Card className="group h-full overflow-hidden !p-0">
        <Link href={`/projects/${encodeURIComponent(project.slug)}`} className="block h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
          <div className="relative aspect-[1.55] overflow-hidden bg-surface-2">
            {project.cover_image_url && !coverFailed ? (
              <Image src={project.cover_image_url} alt={project.title} fill unoptimized onError={() => setCoverFailed(true)} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 360px" className={`object-cover transition-transform duration-500 ${reducedMotion ? '' : 'group-hover:scale-105'}`} />
            ) : <div aria-hidden="true" className="flex h-full items-center justify-center bg-gradient-to-br from-accent-soft to-surface-2"><span className="font-display text-4xl font-semibold text-accent">{project.title.slice(0, 1)}</span></div>}
            <div className="absolute inset-0 bg-gradient-to-t from-background/65 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-100" />
            <motion.span aria-hidden="true" animate={reducedMotion ? undefined : { opacity: [0.3, 0.7, 0.3] }} transition={reducedMotion ? undefined : { duration: 4, repeat: Infinity }} className="absolute right-4 top-4 size-2 rounded-full bg-accent shadow-[0_0_20px_rgb(var(--glow)/0.7)]" />
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-title font-semibold text-text">{project.title}</h3>
              <span className={`mt-1 text-accent transition-transform duration-300 ${reducedMotion ? '' : 'group-hover:translate-x-1'}`} aria-hidden="true"><Arrow /></span>
            </div>
            <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted">{project.summary}</p>
            {project.tech_stack.length > 0 ? <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies"><li className="sr-only">Technologies</li>{project.tech_stack.slice(0, 4).map((tag) => <li key={tag}><Badge className="px-3 py-1">{tag}</Badge></li>)}</ul> : null}
          </div>
        </Link>
      </Card>
    </Reveal>
  );
}
