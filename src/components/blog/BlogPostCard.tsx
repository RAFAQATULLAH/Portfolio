import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/primitives/Badge';
import { Card } from '@/components/primitives/Card';
import { Reveal } from '@/components/motion/Reveal';
import type { ApiData } from '@/lib/api';
import { getReadingMinutes } from '@/lib/markdown';

type Post = NonNullable<ApiData<'/api/blog'>>['items'][number];

export function BlogPostCard({ post, index }: { post: Post; index: number }) {
  return (
    <Reveal delay={index * 0.06}>
      <Card className="group h-full overflow-hidden !p-0">
        <Link href={`/blog/${encodeURIComponent(post.slug)}`} className="block h-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
          <div className="relative aspect-[1.65] overflow-hidden bg-surface-2">
            {post.cover_image_url ? <Image src={post.cover_image_url} alt={post.title} fill unoptimized sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 360px" className="object-cover transition-transform duration-500 group-hover:scale-105" /> : <div aria-hidden="true" className="flex h-full items-center justify-center bg-gradient-to-br from-accent-soft to-surface-2"><span className="font-display text-4xl font-semibold text-accent">{post.title.slice(0, 1)}</span></div>}
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
              {post.published_at ? <time dateTime={post.published_at}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(post.published_at))}</time> : null}
              <span>{getReadingMinutes(post.content)} min read</span>
            </div>
            <h2 className="mt-4 font-display text-title font-semibold text-text transition-colors group-hover:text-accent">{post.title}</h2>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{post.excerpt}</p>
            {post.tags.length > 0 ? <ul className="mt-6 flex flex-wrap gap-2">{post.tags.slice(0, 3).map((tag) => <li key={tag}><Badge className="px-3 py-1">{tag}</Badge></li>)}</ul> : null}
          </div>
        </Link>
      </Card>
    </Reveal>
  );
}
