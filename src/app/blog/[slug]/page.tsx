import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/primitives/Badge';
import { Container } from '@/components/primitives/Container';
import { CharacterPose } from '@/components/character/CharacterPose';
import { MarkdownContent } from '@/components/blog/MarkdownContent';
import { ReadingProgress } from '@/components/blog/ReadingProgress';
import { apiFetch, type ApiData } from '@/lib/api';
import { getReadingMinutes, getTableOfContents } from '@/lib/markdown';

export const revalidate = 60;
export const dynamicParams = true;

type Post = NonNullable<ApiData<'/api/blog'>>['items'][number];
interface RouteProps { params: Promise<{ slug: string }> }

async function getPost(slug: string): Promise<Post | null> {
  try {
    return await apiFetch('/api/blog/{slug}', { pathParams: { slug }, next: { revalidate: 60, tags: ['blog', `blog:${slug}`] } });
  } catch {
    return null;
  }
}

async function getPosts(): Promise<Post[]> {
  try {
    const data = await apiFetch('/api/blog', { query: { limit: 100 }, next: { revalidate: 60, tags: ['blog'] } });
    return data?.items ?? [];
  } catch {
    return [];
  }
}

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: 'Article | Blog' };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      url: new URL(`/blog/${encodeURIComponent(post.slug)}`, siteUrl),
      ...(post.cover_image_url ? { images: [{ url: post.cover_image_url, alt: post.title }] } : {}),
      ...(post.published_at ? { publishedTime: post.published_at } : {}),
    },
  };
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value));
}

export default async function BlogPostPage({ params }: RouteProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const toc = getTableOfContents(post.content);

  return (
    <main className="flex-1 pt-28">
      <ReadingProgress />
      <Container>
        <Link href="/blog" className="mb-8 inline-flex min-h-12 items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"><span aria-hidden="true">←</span> All articles</Link>
        <article>
          <header className="mx-auto mb-12 max-w-4xl">
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-muted">
              {post.published_at ? <time dateTime={post.published_at}>{formatDate(post.published_at)}</time> : null}
              <span>{getReadingMinutes(post.content)} min read</span>
            </div>
            <h1 className="mt-6 font-display text-display font-semibold tracking-tight text-text">{post.title}</h1>
            <p className="mt-6 text-lg leading-8 text-muted">{post.excerpt}</p>
            {post.tags.length > 0 ? <ul className="mt-6 flex flex-wrap gap-2">{post.tags.map((tag) => <li key={tag}><Badge>{tag}</Badge></li>)}</ul> : null}
          </header>

          {post.cover_image_url ? <div className="relative mb-16 aspect-[2/1] overflow-hidden rounded-card border border-border bg-surface-2"><Image src={post.cover_image_url} alt={post.title} fill priority unoptimized sizes="100vw" className="object-cover" /></div> : null}

          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
            <div className="min-w-0"><MarkdownContent content={post.content} /></div>
            <aside className="relative hidden min-h-72 lg:block">
              {toc.length > 0 ? <nav aria-label="Table of contents" className="sticky top-32 rounded-card border border-border bg-surface p-6"><h2 className="font-display text-lg font-semibold text-text">On this page</h2><ol className="mt-5 space-y-3">{toc.map((item) => <li key={`${item.id}-${item.title}`} className={item.depth === 3 ? 'pl-4' : ''}><a href={`#${item.id}`} className="text-sm leading-5 text-muted transition-colors hover:text-accent">{item.title}</a></li>)}</ol></nav> : null}
              <div className="relative mt-8 min-h-64"><CharacterPose pose="blog-reading" side="right" size="md" /></div>
            </aside>
            <div className="relative min-h-48 lg:hidden" aria-hidden="true"><CharacterPose pose="blog-reading" side="right" size="sm" /></div>
          </div>
        </article>
      </Container>
    </main>
  );
}
