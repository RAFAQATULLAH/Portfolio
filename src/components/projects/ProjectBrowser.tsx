'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ApiData } from '@/lib/api';
import { Badge } from '@/components/primitives/Badge';
import { Card } from '@/components/primitives/Card';
import { ProjectCard } from '@/components/home/ProjectCard';

type Project = NonNullable<ApiData<'/api/projects'>>['items'][number];

export function TagFilters({ tags, selectedTag, basePath }: { tags: string[]; selectedTag: string | null; basePath: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();

  function selectTag(tag: string | null): void {
    const params = new URLSearchParams(window.location.search);
    if (tag) params.set('tag', tag);
    else params.delete('tag');
    const query = params.toString();
    router.push(`${pathname || basePath}${query ? `?${query}` : ''}`, { scroll: false });
  }

  return (
    <div className="flex flex-wrap gap-3" aria-label="Filter by technology">
      <motion.button layout type="button" aria-pressed={selectedTag === null} onClick={() => selectTag(null)} className={`rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selectedTag === null ? 'border-accent bg-accent text-accent-foreground' : 'border-border bg-surface text-muted hover:border-accent hover:text-accent'}`}>All</motion.button>
      <AnimatePresence initial={false}>
        {tags.map((tag) => (
          <motion.button key={tag} layout type="button" aria-pressed={selectedTag === tag} onClick={() => selectTag(tag)} initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }} transition={{ duration: reducedMotion ? 0 : 0.2 }} className={`rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selectedTag === tag ? 'border-accent bg-accent text-accent-foreground' : 'border-border bg-surface text-muted hover:border-accent hover:text-accent'}`}>
            {tag}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ProjectGrid({ projects, emptyMessage = 'No projects match this filter yet.' }: { projects: Project[]; emptyMessage?: string }) {
  const reducedMotion = useReducedMotion();
  if (projects.length === 0) {
    return <Card className="py-16 text-center"><p className="text-muted">{emptyMessage}</p></Card>;
  }

  return (
    <motion.div layout aria-live="polite" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout" initial={false}>
        {projects.map((project, index) => (
          <motion.div key={project.id} layout initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97 }} transition={{ duration: reducedMotion ? 0 : 0.28 }}>
            <ProjectCard project={project} index={index} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

export function ProjectMeta({ techStack }: { techStack: string[] }) {
  return <ul className="flex flex-wrap gap-2" aria-label="Technology stack">{techStack.map((tech) => <li key={tech}><Badge>{tech}</Badge></li>)}</ul>;
}

export function ProjectNavigation({ previous, next }: { previous: Project | null; next: Project | null }) {
  return (
    <nav aria-label="Project navigation" className="grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
      {previous ? <Link href={`/projects/${encodeURIComponent(previous.slug)}`} rel="prev" className="rounded-card border border-border bg-surface p-6 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"><span className="font-mono text-xs uppercase tracking-wider text-muted">Previous project</span><span className="mt-2 block font-display text-title font-semibold text-text">{previous.title}</span></Link> : <span />}
      {next ? <Link href={`/projects/${encodeURIComponent(next.slug)}`} rel="next" className="rounded-card border border-border bg-surface p-6 text-right transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"><span className="font-mono text-xs uppercase tracking-wider text-muted">Next project</span><span className="mt-2 block font-display text-title font-semibold text-text">{next.title}</span></Link> : <span />}
    </nav>
  );
}

