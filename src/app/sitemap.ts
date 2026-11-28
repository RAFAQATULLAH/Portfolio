import type { MetadataRoute } from 'next';
import { apiFetch } from '@/lib/api';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projectResult, postResult] = await Promise.all([
    apiFetch('/api/projects', { query: { page: 1, limit: 100 }, next: { revalidate: 3600, tags: ['projects'] } }).catch(() => null),
    apiFetch('/api/blog', { query: { page: 1, limit: 100 }, next: { revalidate: 3600, tags: ['blog'] } }).catch(() => null),
  ]);
  const staticRoutes: MetadataRoute.Sitemap = ['', '/projects', '/about', '/blog', '/contact'].map((path) => ({
    url: new URL(path || '/', siteUrl).toString(),
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.7,
  }));
  const projectRoutes: MetadataRoute.Sitemap = (projectResult?.items ?? []).map((project) => ({
    url: new URL(`/projects/${encodeURIComponent(project.slug)}`, siteUrl).toString(),
    lastModified: new Date(project.updated_at),
    changeFrequency: 'monthly',
    priority: project.featured ? 0.8 : 0.6,
  }));
  const postRoutes: MetadataRoute.Sitemap = (postResult?.items ?? []).map((post) => ({
    url: new URL(`/blog/${encodeURIComponent(post.slug)}`, siteUrl).toString(),
    lastModified: new Date(post.updated_at),
    changeFrequency: 'yearly',
    priority: 0.6,
  }));
  return [...staticRoutes, ...projectRoutes, ...postRoutes];
}
