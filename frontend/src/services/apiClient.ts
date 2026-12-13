import { getApiErrorMessage } from '../utils/errors';

const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export function apiUrl(path: string) {
  return `${apiBase}/${path.replace(/^\//, '')}`;
}

export function imageUrl(path: string) {
  if (/^https?:\/\//.test(apiBase)) return new URL(path, apiBase).href;
  return path;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(apiUrl(path), init);
  } catch {
    throw new ApiError(0, 'Could not reach the server. Please try again.');
  }
}

export async function checkResponse(response: Response) {
  if (response.ok) return;
  let message = (await response.text()).trim();
  try {
    const body = JSON.parse(message);
    if (typeof body?.message === 'string') message = body.message;
    else if (typeof body?.error === 'string') message = body.error;
  } catch {}
  throw new ApiError(response.status, getApiErrorMessage(response.status, message));
}
