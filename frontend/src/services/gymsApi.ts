import type { Gym, GymInput } from '../types/gym';
import { authFetch } from '../state/session';
import { checkResponse } from './apiClient';

export async function getGyms(): Promise<Gym[]> {
  const response = await authFetch('/gyms');
  await checkResponse(response);
  return response.json();
}

// Administrator-only endpoints (role 3).

export async function createGym(gym: GymInput): Promise<number> {
  const response = await authFetch('/gyms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(gym),
  });
  await checkResponse(response);
  const result = await response.json();
  return result.id;
}

export async function updateGym(id: number, gym: GymInput) {
  const response = await authFetch(`/gyms/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(gym),
  });
  await checkResponse(response);
}

export async function deleteGym(id: number) {
  const response = await authFetch(`/gyms/${id}`, { method: 'DELETE' });
  await checkResponse(response);
}
