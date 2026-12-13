import { registrationBody, imageBody } from '../utils/requestBodies';
import { authFetch } from '../state/session';
import { checkResponse } from './apiClient';
import type { RegisterRequest } from '../types/auth';
import type { ProfileUpdateRequest } from '../types/profile';
import type { AdminUserDetails, AdminUserList } from '../types/admin';

// Administrator-only endpoints (role 3).

export async function listUsers(page: number, limit: number): Promise<AdminUserList> {
  const response = await authFetch(`/users?page=${page}&limit=${limit}`);
  await checkResponse(response);
  return response.json();
}

export async function getUser(id: number): Promise<AdminUserDetails> {
  const response = await authFetch(`/users/${id}`);
  await checkResponse(response);
  return response.json();
}

export async function createUser(data: RegisterRequest, images: File[]): Promise<number> {
  const body = registrationBody(data, images);
  const response = await authFetch('/users', { method: 'POST', body });
  await checkResponse(response);
  const result = await response.json();
  return result.id;
}

export async function updateUser(id: number, data: ProfileUpdateRequest & { password?: string }) {
  const response = await authFetch(`/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  await checkResponse(response);
}

export async function deleteUser(id: number) {
  const response = await authFetch(`/users/${id}`, { method: 'DELETE' });
  await checkResponse(response);
}

export async function addUserImage(id: number, image: File) {
  const body = imageBody(image);
  const response = await authFetch(`/users/${id}/images`, { method: 'POST', body });
  await checkResponse(response);
}

export async function deleteUserImage(id: number, imageId: number) {
  const response = await authFetch(`/users/${id}/images/${imageId}`, { method: 'DELETE' });
  await checkResponse(response);
}
