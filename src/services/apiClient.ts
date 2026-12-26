import { ENV } from '../config/env';
import type { ApiErrorPayload } from '../types';

/**
 * Centralized HTTP client scaffolded for a future Node.js / Express + MongoDB
 * backend. Handles:
 *   - Base URL resolution from ENV.API_BASE_URL
 *   - Optional JWT Bearer Authorization header injection
 *   - Standardized Express JSON error parsing (ApiClientError)
 *
 * UI components must never import apiClient or call fetch/axios directly;
 * only modules inside src/services/ may call apiClient.
 */

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'ApiClientError';
    this.status = payload.status;
    this.code = payload.code;
    this.details = payload.details;
  }
}

type TokenProvider = () => string | null;

let inMemoryToken: string | null = null;
let externalTokenProvider: TokenProvider | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function registerTokenProvider(provider: TokenProvider | null): void {
  externalTokenProvider = provider;
}

export function getAuthToken(): string | null {
  return externalTokenProvider ? externalTokenProvider() : inMemoryToken;
}

export function clearAuthToken(): void {
  inMemoryToken = null;
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  skipAuth?: boolean;
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${ENV.API_BASE_URL}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  try {
    const json = (await response.json()) as Partial<{
      code: string;
      message: string;
      error: string;
      details: unknown;
    }>;

    return new ApiClientError({
      status: response.status,
      code: json.code || `HTTP_${response.status}`,
      message:
        json.message ||
        json.error ||
        response.statusText ||
        'An unexpected API error occurred.',
      details: json.details,
    });
  } catch {
    return new ApiClientError({
      status: response.status,
      code: `HTTP_${response.status}`,
      message: response.statusText || 'An unexpected API error occurred.',
    });
  }
}

async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, params, skipAuth = false, headers, ...rest } = options;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Accept')) {
    requestHeaders.set('Accept', 'application/json');
  }
  if (body !== undefined && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const token = getAuthToken();
    if (token) {
      requestHeaders.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(buildUrl(path, params), {
    ...rest,
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    request<T>('POST', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    request<T>('PUT', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    request<T>('PATCH', path, { ...options, body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    request<T>('DELETE', path, options),
};
