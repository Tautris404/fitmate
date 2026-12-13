import { imageBody } from '../utils/requestBodies';
import { authFetch } from '../state/session';
import { checkResponse } from './apiClient';
import type { ProfileUpdateRequest, UserProfile } from '../types/profile';

export async function getMyProfile(): Promise<UserProfile> {
  const response = await authFetch('/users/me');
  await checkResponse(response);
  return response.json();
}

export async function updateMyProfile(profile: ProfileUpdateRequest) {
  const response = await authFetch('/users/me', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  });
  await checkResponse(response);
}

export async function addMyImage(image: File) {
  const body = imageBody(image);
  const response = await authFetch('/users/me/images', { method: 'POST', body });
  await checkResponse(response);
}

export async function deleteMyImage(imageId: number) {
  const response = await authFetch(`/users/me/images/${imageId}`, { method: 'DELETE' });
  await checkResponse(response);
}
