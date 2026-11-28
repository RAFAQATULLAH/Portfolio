import type { Metadata } from 'next';
import { Section } from '@/components/primitives/Section';
import { Container } from '@/components/primitives/Container';
import { ProjectGrid, TagFilters } from '@/components/projects/ProjectBrowser';
import { apiFetch, type ApiData } from '@/lib/api';

export const revalidate = 60;
export const metadata: Metadata = {
  title: 'Projects | Personal Portfolio',
  description: 'Published projects and selected work.',
};

type ProjectPageData = NonNullable<ApiData<'/api/projects'>>;
type Project = ProjectPageData['items'][number];
type SearchParams = Promise<{ tag?: string | string[] }>;

async function loadProjects(): Promise<ProjectPageData | null> {
  try {
    return await apiFetch('/api/projects', { query: { page: 1, limit: 100 }, next: { revalidate: 60, tags: ['projects'] } });
  } catch {
    return null;
  }
}

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const [{ tag: rawTag }, response] = await Promise.all([searchParams, loadProjects()]);
  const selectedTag = Array.isArray(rawTag) ? rawTag[0] ?? null : rawTag ?? null;
  const allProjects = response?.items ?? [];
  const tags = [...new Set(allProjects.flatMap((project) => project.tech_stack))].sort((a, b) => a.localeCompare(b));
  const projects: Project[] = selectedTag ? allProjects.filter((project) => project.tech_stack.includes(selectedTag)) : allProjects;

  return (
    <main className="flex-1 pt-28">
      <Section eyebrow="Selected work" title="Projects" subtitle="A collection of published work and experiments.">
        <Container className="!px-0">
          {tags.length > 0 ? <div className="mb-10"><TagFilters tags={tags} selectedTag={selectedTag} basePath="/projects" /></div> : null}
          <ProjectGrid projects={projects} emptyMessage={selectedTag ? `No projects tagged “${selectedTag}”.` : 'No published projects yet.'} />
        </Container>
      </Section>
    </main>
  );
}
