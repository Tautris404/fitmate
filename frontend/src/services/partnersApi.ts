import { authFetch } from '../state/session';
import { checkResponse } from './apiClient';
import type { PartnerPage, SwipeAction } from '../types/partners';

/** First call without a cursor; later pages pass the same seed and the previous next_after_id. */
export async function getPartners(cursor?: { seed: string; afterId: number }): Promise<PartnerPage> {
  const query = cursor ? `?seed=${encodeURIComponent(cursor.seed)}&after_id=${cursor.afterId}` : '';
  const response = await authFetch(`/athletes${query}`);
  await checkResponse(response);
  return response.json();
}

/** Returns true when the other athlete already liked this one (a match). */
export async function swipePartner(targetUserId: number, action: SwipeAction): Promise<boolean> {
  const response = await authFetch('/swipes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ target_user_id: targetUserId, action }),
  });
  await checkResponse(response);
  const result = await response.json();
  return Boolean(result.match);
}
