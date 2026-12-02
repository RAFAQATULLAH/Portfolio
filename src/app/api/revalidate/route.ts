import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';

const requestSchema = z.object({
  tags: z.array(z.string().min(1).max(120)).max(40).optional(),
  paths: z.array(z.string().startsWith('/').max(2048)).max(40).optional(),
}).strict();

const defaultTags = ['profile', 'projects', 'skills', 'experience', 'education', 'testimonials', 'blog'];
const defaultPaths = ['/', '/projects', '/projects/[slug]', '/about', '/blog', '/blog/[slug]', '/contact', '/sitemap.xml'];

function response(status: number, message: string, code: string): NextResponse {
  return NextResponse.json({ data: null, error: { message, code } }, { status });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const expectedSecret = process.env.REVALIDATE_SECRET;
  if (!expectedSecret) return response(500, 'Revalidation is not configured', 'REVALIDATE_NOT_CONFIGURED');

  const suppliedSecret = request.headers.get('x-revalidate-secret') ?? request.headers.get('revalidate_secret');
  if (!suppliedSecret || suppliedSecret !== expectedSecret) return response(401, 'Unauthorized', 'UNAUTHORIZED');

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return response(400, 'Request body must be valid JSON', 'INVALID_JSON');
  }
  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) return response(400, 'Invalid revalidation request', 'INVALID_REVALIDATION_REQUEST');

  const tags = parsed.data.tags?.length ? parsed.data.tags : defaultTags;
  const paths = parsed.data.paths?.length ? parsed.data.paths : defaultPaths;
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  for (const path of paths) {
    if (path.includes('[')) revalidatePath(path, 'page');
    else revalidatePath(path);
  }

  return NextResponse.json({ data: { revalidated: true, tags, paths }, error: null });
}
