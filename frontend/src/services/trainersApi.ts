import { authFetch } from '../state/session';
import { checkResponse } from './apiClient';
import type { Review, ReviewInput, TrainerPage } from '../types/trainers';

async function getJson<T>(path: string): Promise<T> {
  const response = await authFetch(path);
  await checkResponse(response);
  return response.json();
}

async function sendJson(path: string, method: string, body?: unknown) {
  const response = await authFetch(path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  await checkResponse(response);
  return response;
}

export const getGymTrainers = (gymId: number, page: number) =>
  getJson<TrainerPage>(`/gyms/${gymId}/trainers?page=${page}`);

export const likeTrainer = async (trainerId: number) => {
  await sendJson(`/trainers/${trainerId}/likes`, 'POST');
};

/** Reviews about a trainer; the logged-in user's own reviews come first (is_mine). */
export const getTrainerReviews = (trainerId: number) => getJson<Review[]>(`/trainers/${trainerId}/reviews`);

/** Reviews about the logged-in trainer. */
export const getMyTrainerReviews = () => getJson<Review[]>('/trainers/reviews/me');

export const getReview = (reviewId: number) => getJson<Review>(`/reviews/${reviewId}`);

export const createReview = async (trainerId: number, review: ReviewInput): Promise<number> => {
  const response = await sendJson('/reviews', 'POST', { trainer_user_id: trainerId, ...review });
  return (await response.json()).id;
};

export const updateReview = async (reviewId: number, review: ReviewInput) => {
  await sendJson(`/reviews/${reviewId}`, 'PUT', review);
};

export const deleteReview = async (reviewId: number) => {
  await sendJson(`/reviews/${reviewId}`, 'DELETE');
};
