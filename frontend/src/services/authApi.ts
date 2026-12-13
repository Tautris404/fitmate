import { registrationBody } from '../utils/requestBodies';
import type { RegisterRequest, TokenPair } from '../types/auth';
import { apiFetch, ApiError, checkResponse } from './apiClient';

export async function registerAccount(data: RegisterRequest, images: File[]) {
  const body = registrationBody(data, images);
  const response = await apiFetch('/auth/register', { method: 'POST', body });
  await checkResponse(response);
}

async function postAuth(path: string, data: unknown) {
  const response = await apiFetch(`/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  await checkResponse(response);
  return response;
}

async function readTokens(response: Response): Promise<TokenPair> {
  const data = await response.json();
  if (typeof data?.access_token !== 'string' || typeof data?.refresh_token !== 'string') {
    throw new ApiError(502, 'The server returned an invalid session. Please log in again.');
  }
  return data;
}

export async function loginWithPassword(email: string, password: string) {
  return readTokens(await postAuth('login', { email, password }));
}

export async function refreshTokens(refreshToken: string) {
  return readTokens(await postAuth('refresh', { refresh_token: refreshToken }));
}

export async function revokeRefreshToken(refreshToken: string) {
  await postAuth('logout', { refresh_token: refreshToken });
}
