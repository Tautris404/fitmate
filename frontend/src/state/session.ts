import { useSyncExternalStore } from 'react';
import { apiFetch, ApiError } from '../services/apiClient';
import { refreshTokens, revokeRefreshToken } from '../services/authApi';
import type { Session, TokenPair } from '../types/auth';
import { readStorage, removeFromStorage, writeStorage } from '../utils/storage';

const storageKey = 'fitmate.session';
const listeners = new Set<() => void>();

function readStoredSession(): Session | null {
  const value = readStorage(storageKey);
  if (!value || typeof value !== 'object') return null;
  const data = value as Partial<Session>;
  if (typeof data.accessToken !== 'string' || !data.accessToken ||
      typeof data.refreshToken !== 'string' || !data.refreshToken || typeof data.email !== 'string') return null;
  return { accessToken: data.accessToken, refreshToken: data.refreshToken, email: data.email };
}

let session: Session | null = readStoredSession();

function notify() { listeners.forEach((listener) => listener()); }
function saveSession(next: Session | null) {
  session = next;
  if (next) writeStorage(storageKey, next);
  else removeFromStorage(storageKey);
  notify();
}

window.addEventListener('storage', (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  session = readStoredSession();
  notify();
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useSession() { return useSyncExternalStore(subscribe, () => session); }
export function startSession(tokens: TokenPair, email: string) {
  saveSession({ accessToken: tokens.access_token, refreshToken: tokens.refresh_token, email });
}

function readTokenPayload(token: string): Record<string, unknown> {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '=')));
  } catch { return {}; }
}

function expiresAt(token: string): number {
  const { exp } = readTokenPayload(token);
  return typeof exp === 'number' ? exp * 1000 : 0;
}

export const ADMIN_ROLE = 3;

/** Role from the access token (1 athlete, 2 trainer, 3 administrator); 0 when unknown. */
export function getSessionRole(current: Session | null): number {
  if (!current) return 0;
  const { role_id: roleId } = readTokenPayload(current.accessToken);
  return typeof roleId === 'number' ? roleId : 0;
}

let refreshInProgress: { current: Session; promise: Promise<Session | null> } | null = null;

async function requestNewTokens(current: Session): Promise<Session | null> {
  try {
    const tokens = await refreshTokens(current.refreshToken);
    if (session === current) startSession(tokens, current.email);
  } catch (error) {
    if (session === current && error instanceof ApiError && (error.status === 400 || error.status === 401)) {
      saveSession(null);
    } else if (session === current) {
      throw error;
    }
  }
  return session;
}

function refreshSession(): Promise<Session | null> {
  if (!session) return Promise.resolve(null);
  if (refreshInProgress?.current === session) return refreshInProgress.promise;
  const current = session;
  const promise = requestNewTokens(current).finally(() => {
    if (refreshInProgress?.promise === promise) refreshInProgress = null;
  });
  refreshInProgress = { current, promise };
  return promise;
}

export function ensureFreshSession(): Promise<Session | null> {
  if (!session || expiresAt(session.accessToken) > Date.now() + 30_000) return Promise.resolve(session);
  return refreshSession();
}

function fetchWithToken(path: string, init: RequestInit, current: Session | null) {
  const headers = new Headers(init.headers);
  if (current) headers.set('Authorization', `Bearer ${current.accessToken}`);
  return apiFetch(path, { ...init, headers });
}

export async function authFetch(path: string, init: RequestInit = {}) {
  const current = await ensureFreshSession();
  const response = await fetchWithToken(path, init, current);
  if (response.status !== 401 || !current || !session) return response;
  const fresh = session === current ? await refreshSession() : await ensureFreshSession();
  return fresh ? fetchWithToken(path, init, fresh) : response;
}

export async function logout() {
  const current = session;
  saveSession(null);
  if (current) {
    try { await revokeRefreshToken(current.refreshToken); }
    catch {}
  }
}
