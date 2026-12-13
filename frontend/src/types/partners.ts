import type { Gym } from './gym';
import type { UserImage, WorkoutTime } from './profile';

/** One athlete from GET /athletes, shown as a card on the Partners page. */
export type PartnerProfile = {
  id: number;
  first_name: string;
  bio: string;
  age: number;
  height: number;
  weight: number;
  experience_years: number;
  images: UserImage[];
  gyms: Gym[];
  preferred_workout_times: WorkoutTime[];
};

export type PartnerPage = {
  athletes: PartnerProfile[];
  seed: string;
  next_after_id?: number;
  has_more: boolean;
};

/** "like" = like, "dislike" = skip (values defined by the API). */
export type SwipeAction = 'like' | 'dislike';
