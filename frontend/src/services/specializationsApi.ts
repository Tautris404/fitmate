import type { Specialization } from '../types/specialization';
import { apiFetch, checkResponse } from './apiClient';

export async function getSpecializations(): Promise<Specialization[]> {
  const response = await apiFetch('/specializations');
  await checkResponse(response);
  return response.json();
}
