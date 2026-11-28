import type { Metadata } from 'next';
import { Section } from '@/components/primitives/Section';
import { Container } from '@/components/primitives/Container';
import { Card } from '@/components/primitives/Card';
import { TagFilters } from '@/components/projects/ProjectBrowser';
import { BlogPostCard } from '@/components/blog/BlogPostCard';
import { apiFetch, type ApiData } from '@/lib/api';

export const revalidate = 60;
export const metadata: Metadata = {
  title: 'Blog | Personal Portfolio',
  description: 'Articles and notes from my work.',
};

type BlogPageData = NonNullable<ApiData<'/api/blog'>>;
type Post = BlogPageData['items'][number];
type SearchParams = Promise<{ tag?: string | string[] }>;

async function loadPosts(): Promise<BlogPageData | null> {
  try {
    return await apiFetch('/api/blog', { query: { page: 1, limit: 100 }, next: { revalidate: 60, tags: ['blog'] } });
  } catch {
    return null;
  }
}

export default async function BlogPage({ searchParams }: { searchParams: SearchParams }) {
  const [{ tag: rawTag }, response] = await Promise.all([searchParams, loadPosts()]);
  const selectedTag = Array.isArray(rawTag) ? rawTag[0] ?? null : rawTag ?? null;
  const posts = response?.items ?? [];
  const tags = [...new Set(posts.flatMap((post) => post.tags))].sort((a, b) => a.localeCompare(b));
  const visiblePosts: Post[] = selectedTag ? posts.filter((post) => post.tags.includes(selectedTag)) : posts;

  return (
    <main className="flex-1 pt-28">
      <Section eyebrow="Writing" title="Blog" subtitle="Notes, ideas, and things I’ve learned along the way.">
        <Container className="!px-0">
          {tags.length > 0 ? <div className="mb-10"><TagFilters tags={tags} selectedTag={selectedTag} basePath="/blog" /></div> : null}
          {visiblePosts.length > 0 ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{visiblePosts.map((post, index) => <BlogPostCard key={post.id} post={post} index={index} />)}</div> : <Card className="py-16 text-center"><p className="text-muted">{selectedTag ? `No posts tagged “${selectedTag}”.` : 'No published posts yet.'}</p></Card>}
        </Container>
      </Section>
    </main>
  );
}
