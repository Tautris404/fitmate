import { authFetch } from '../state/session';
import { checkResponse } from './apiClient';
import type { Match } from '../types/match';

export async function getMatches(): Promise<Match[]> {
  const response = await authFetch('/matches');
  await checkResponse(response);
  return response.json();
}
