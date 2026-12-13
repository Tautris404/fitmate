import type { RegisterRequest } from './auth';
import type { Gym } from './gym';
import type { Specialization } from './specialization';

export type AthleteProfile = NonNullable<RegisterRequest['athlete_profile']>;
export type WorkoutTime = RegisterRequest['preferred_workout_times'][number];
export type ProfileUpdateRequest = Omit<RegisterRequest, 'email' | 'password' | 'role'>;
export type UserImage = { id: number; image_url: string };

export type UserProfile = {
  email: string;
  first_name: string;
  gender: RegisterRequest['gender'];
  bio: string;
  images: UserImage[];
  gyms: Gym[];
  preferred_workout_times: WorkoutTime[];
  athlete_profile?: AthleteProfile;
  trainer_profile?: {
    work_experience_years: number;
    education: string;
    specializations: Specialization[];
  };
};
