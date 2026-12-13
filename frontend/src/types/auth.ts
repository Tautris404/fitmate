export type TokenPair = { access_token: string; refresh_token: string };
export type Session = { accessToken: string; refreshToken: string; email: string };
export type Gender = 'male' | 'female' | 'other';

export type RegisterRequest = {
  email: string;
  password: string;
  role: 1 | 2;
  first_name: string;
  gender: Gender;
  bio: string;
  gym_ids: number[];
  preferred_workout_times: { day_of_week: number; start_time: string; end_time: string }[];
  athlete_profile?: {
    date_of_birth: string;
    height: number;
    weight: number;
    experience_years: number;
    min_age: number;
    max_age: number;
    preferred_gender: Gender | 'all';
    min_experience: number;
    max_experience: number;
  };
  trainer_profile?: {
    work_experience_years: number;
    education: string;
    specialization_ids: number[];
  };
};
