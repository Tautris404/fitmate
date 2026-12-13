import type { Gender } from '../types/auth';
import type { ProfileUpdateRequest, UserProfile } from '../types/profile';

export function getProfileFormData(
  form: FormData,
  accountType: 1 | 2,
  selectedGymIds: number[],
  original?: UserProfile,
): ProfileUpdateRequest {
  function text(name: string) {
    return String(form.get(name) || '');
  }
  // Partner preferences are required in the form; when the form has no such field
  // (e.g. a trainer switching roles), the saved value is kept.
  function preference(name: string, saved: number) {
    return form.has(name) ? Number(text(name)) : saved;
  }

  const data: ProfileUpdateRequest = {
    first_name: text('first_name').trim(),
    gender: text('gender') as Gender,
    bio: text('bio').trim(),
    gym_ids: selectedGymIds,
    preferred_workout_times: original?.preferred_workout_times || [],
  };

  if (accountType === 1) {
    const athlete = original?.athlete_profile;
    data.athlete_profile = {
      date_of_birth: text('date_of_birth'),
      height: Number(text('height')),
      weight: Number(text('weight')),
      experience_years: Number(text('experience_years')),
      min_age: preference('min_age', athlete?.min_age ?? 0),
      max_age: preference('max_age', athlete?.max_age ?? 100),
      preferred_gender: (text('preferred_gender') || athlete?.preferred_gender || 'all') as
        Gender | 'all',
      min_experience: preference('min_experience', athlete?.min_experience ?? 0),
      max_experience: preference('max_experience', athlete?.max_experience ?? 100),
    };
  } else {
    data.trainer_profile = {
      work_experience_years: Number(text('work_experience_years')),
      education: text('education').trim(),
      specialization_ids: form.has('specializations_present')
        ? form.getAll('specialization_ids').map(Number)
        : original?.trainer_profile?.specializations.map((item) => item.id) || [],
    };
  }

  if (form.has('workout_times_present')) {
    const days = form.getAll('workout_day');
    const starts = form.getAll('workout_start');
    const ends = form.getAll('workout_end');
    data.preferred_workout_times = days.map((day, index) => ({
      day_of_week: Number(day),
      start_time: String(starts[index]),
      end_time: String(ends[index]),
    }));
  }

  return data;
}
