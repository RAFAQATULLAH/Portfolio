import type { components, paths } from '@/types/api';

type ApiPath = keyof paths & string;
type ApiMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';
type Operation<P extends ApiPath, M extends ApiMethod> = M extends keyof paths[P]
  ? paths[P][M]
  : never;
type JsonBody<T> = T extends { content: { 'application/json': infer Body } } ? Body : never;
type SuccessfulBody<T> = T extends { responses: infer Responses }
  ? {
      [Status in keyof Responses]: Status extends 200 | 201 | 202
        ? JsonBody<Responses[Status]>
        : never;
    }[keyof Responses]
  : never;
type ResponseData<T> = T extends { data: infer Data } ? Data : T;
export type ApiData<P extends ApiPath, M extends ApiMethod = 'get'> = ResponseData<
  SuccessfulBody<Operation<P, M>>
>;

export type ApiErrorBody = components['schemas']['ApiError'];

export class ApiError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface ApiFetchOptions<M extends ApiMethod = 'get'>
  extends Omit<RequestInit, 'method' | 'body'> {
  method?: M;
  body?: BodyInit | null;
  query?: Readonly<Record<string, string | number | boolean | undefined>>;
  pathParams?: Readonly<Record<string, string>>;
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getApiError(value: unknown): ApiErrorBody | null {
  if (!isRecord(value) || !isRecord(value.error)) return null;
  const error = value.error;
  if (typeof error.message !== 'string') return null;
  if (typeof error.code === 'string') return { message: error.message, code: error.code };
  return { message: error.message };
}

function buildUrl(
  path: ApiPath,
  pathParams: ApiFetchOptions['pathParams'],
  query: ApiFetchOptions['query'],
): URL {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new ApiError('NEXT_PUBLIC_API_URL is not configured', 0, 'API_URL_MISSING');
  }

  const pathname = path.replace(/\{([^}]+)\}/g, (_match, name: string) => {
    const value = pathParams?.[name];
    if (value === undefined) {
      throw new ApiError(`Missing path parameter: ${name}`, 0, 'PATH_PARAMETER_MISSING');
    }
    return encodeURIComponent(value);
  });
  const url = new URL(pathname, baseUrl);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url;
}

/** Fetches a spec-defined endpoint, returning its `data` payload or throwing ApiError. */
export async function apiFetch<P extends ApiPath, M extends ApiMethod = 'get'>(
  path: P,
  options: ApiFetchOptions<M> = {},
): Promise<ApiData<P, M>> {
  const { query, pathParams, next, headers, ...requestInit } = options;
  const url = buildUrl(path, pathParams, query);
  const response = await fetch(url, {
    ...requestInit,
    headers,
    ...(next ? { next } : {}),
    method: options.method ?? 'get',
  });

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const apiError = getApiError(body);
    throw new ApiError(
      apiError?.message ?? `API request failed with status ${response.status}`,
      response.status,
      apiError?.code,
    );
  }

  if (isRecord(body) && 'data' in body) {
    return body.data as ApiData<P, M>;
  }
  return body as ApiData<P, M>;
}
