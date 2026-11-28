'use client';

import dynamic from 'next/dynamic';
import { useInView } from 'motion/react';
import { useRef } from 'react';

const ProjectGallery = dynamic(() => import('@/components/projects/ProjectVisuals').then((module) => module.ProjectGallery), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="mt-16 h-64 animate-pulse rounded-2xl bg-surface-2" />,
});

export function ProjectGalleryLazy({ images, title }: { images: string[]; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, margin: '240px' });
  return <div ref={ref}>{visible ? <ProjectGallery images={images} title={title} /> : images.length ? <div aria-hidden="true" className="mt-16 h-64 rounded-2xl bg-surface-2" /> : null}</div>;
}
