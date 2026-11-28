import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/primitives/Badge';
import { Container } from '@/components/primitives/Container';
import { Reveal } from '@/components/motion/Reveal';
import { CharacterPose } from '@/components/character/CharacterPose';
import { MarkdownContent } from '@/components/blog/MarkdownContent';
import { ProjectCover } from '@/components/projects/ProjectVisuals';
import { ProjectGalleryLazy } from '@/components/projects/ProjectGalleryLazy';
import { ProjectMeta, ProjectNavigation } from '@/components/projects/ProjectBrowser';
import { apiFetch, type ApiData } from '@/lib/api';

export const revalidate = 60;
export const dynamicParams = true;

type Project = NonNullable<ApiData<'/api/projects'>>['items'][number];
interface RouteProps { params: Promise<{ slug: string }> }

async function getProject(slug: string): Promise<Project | null> {
  try {
    return await apiFetch('/api/projects/{slug}', { pathParams: { slug }, next: { revalidate: 60, tags: ['projects', `project:${slug}`] } });
  } catch {
    return null;
  }
}

async function getProjectList(): Promise<Project[]> {
  try {
    const result = await apiFetch('/api/projects', { query: { limit: 100 }, next: { revalidate: 60, tags: ['projects'] } });
    return result?.items ?? [];
  } catch {
    return [];
  }
}

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const projects = await getProjectList();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: 'Project | Personal Portfolio' };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  return {
    title: `${project.title} | Projects`,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      type: 'article',
      url: new URL(`/projects/${encodeURIComponent(project.slug)}`, siteUrl),
      ...(project.cover_image_url ? { images: [{ url: project.cover_image_url, alt: project.title }] } : {}),
    },
  };
}

function ActionLink({ href, children }: { href: string; children: string }) {
  return <Link href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">{children}<span aria-hidden="true">↗</span></Link>;
}

export default async function ProjectDetailPage({ params }: RouteProps) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([getProject(slug), getProjectList()]);
  if (!project) notFound();
  const galleryImages = [...new Set([project.cover_image_url, ...project.gallery].filter((url): url is string => Boolean(url)))];
  const index = allProjects.findIndex((item) => item.slug === project.slug);
  const previous = index > 0 ? allProjects[index - 1] ?? null : null;
  const next = index >= 0 ? allProjects[index + 1] ?? null : null;

  return (
    <main className="flex-1 pt-28">
      <Container>
        <Link href="/projects" className="mb-8 inline-flex min-h-12 items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"><span aria-hidden="true">←</span> All projects</Link>
        <Reveal>
          <header className="mb-10 max-w-4xl">
            <Badge>Project</Badge>
            <h1 className="mt-5 font-display text-display font-semibold tracking-tight text-text">{project.title}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">{project.summary}</p>
          </header>
        </Reveal>

        {project.cover_image_url ? <ProjectCover src={project.cover_image_url} alt={project.title} /> : <div aria-hidden="true" className="relative flex h-[36vh] min-h-72 items-center justify-center overflow-hidden rounded-card border border-border bg-gradient-to-br from-accent-soft to-surface-2"><span className="font-display text-display font-semibold text-accent">{project.title.slice(0, 1)}</span></div>}

        <div className="mt-8 flex flex-col gap-6 border-b border-border pb-8 lg:flex-row lg:items-center lg:justify-between">
          <ProjectMeta techStack={project.tech_stack} />
          <div className="flex flex-wrap gap-3">
            {project.live_url ? <ActionLink href={project.live_url}>Live project</ActionLink> : null}
            {project.github_url ? <ActionLink href={project.github_url}>Source code</ActionLink> : null}
          </div>
        </div>

        <div className="grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_190px]">
          <article className="min-w-0"><h2 className="sr-only">Project description</h2><MarkdownContent content={project.description} /></article>
          <aside className="relative min-h-44" aria-hidden="true"><CharacterPose pose="projects-pointing" side="right" size="md" /></aside>
        </div>

        <ProjectGalleryLazy images={galleryImages} title={project.title} />
        <div className="my-16"><ProjectNavigation previous={previous} next={next} /></div>
      </Container>
    </main>
  );
}
