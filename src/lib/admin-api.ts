'use client';

import { createClient } from '@/lib/supabase/browser';
import { apiFetch, type ApiData, type ApiFetchOptions } from '@/lib/api';
import type { paths } from '@/types/api';

export type AdminPath = Extract<keyof paths, `/api/admin/${string}`>;
export type AdminMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

export async function adminFetch<P extends AdminPath, M extends AdminMethod = 'get'>(
  path: P,
  options: ApiFetchOptions<M> = {},
): Promise<ApiData<P, M>> {
  const { data: { session }, error } = await createClient().auth.getSession();
  if (error || !session?.access_token) throw new Error('Your admin session has expired. Please sign in again.');
  const headers = new Headers(options.headers);
  headers.set('Authorization', `Bearer ${session.access_token}`);
  return apiFetch(path, { ...options, headers });
}

export async function adminUpload<P extends '/api/admin/upload' | '/api/admin/resume'>(
  path: P,
  body: FormData,
  onProgress: (percent: number) => void,
): Promise<ApiData<P, 'post'>> {
  const { data: { session }, error } = await createClient().auth.getSession();
  if (error || !session?.access_token) throw new Error('Your admin session has expired. Please sign in again.');
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error('NEXT_PUBLIC_API_URL is not configured.');
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', new URL(path, baseUrl).toString());
    request.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });
    request.addEventListener('error', () => reject(new Error('Upload failed. Check your connection and try again.')));
    request.addEventListener('load', () => {
      let parsed: unknown;
      try { parsed = JSON.parse(request.responseText); } catch { reject(new Error('The server returned an invalid upload response.')); return; }
      if (request.status < 200 || request.status >= 300) {
        const message = typeof parsed === 'object' && parsed !== null && 'error' in parsed && typeof parsed.error === 'object' && parsed.error !== null && 'message' in parsed.error && typeof parsed.error.message === 'string' ? parsed.error.message : `Upload failed with status ${request.status}.`;
        reject(new Error(message));
        return;
      }
      if (typeof parsed !== 'object' || parsed === null || !('data' in parsed)) { reject(new Error('The server returned an invalid upload response.')); return; }
      resolve(parsed.data as ApiData<P, 'post'>);
    });
    request.send(body);
  });
}
