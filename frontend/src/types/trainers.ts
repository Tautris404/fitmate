import type { Specialization } from './specialization';
import type { Gym } from './gym';
import type { UserImage, WorkoutTime } from './profile';

/** One trainer from GET /gyms/{id}/trainers. */
export type Trainer = {
  id: number;
  first_name: string;
  bio: string;
  work_experience_years: number;
  education: string;
  specializations: Specialization[];
  images: UserImage[];
  gyms: Gym[];
  preferred_workout_times: WorkoutTime[];
  average_rating: number;
  review_count: number;
  /** Whether the logged-in athlete has liked this trainer (likes cannot be removed). */
  liked: boolean;
  /** The logged-in user's review of this trainer, or null when they have not written one. */
  my_review_id: number | null;
};

export type TrainerPage = {
  trainers: Trainer[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type Review = {
  id: number;
  author_name: string;
  comment: string;
  rating: number;
  /** Written by the logged-in user; such reviews come first in a trainer's list. */
  is_mine: boolean;
};

export type ReviewInput = { rating: number; comment: string };
