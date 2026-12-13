import type { UserProfile } from '../../types/profile';
import { ProfileFields } from './ProfileFields';
import { AthletePreferences } from './AthletePreferences';
import { SpecializationPicker } from './SpecializationPicker';
import { GymPicker } from './GymPicker';
import { WorkoutTimesFields } from './WorkoutTimesFields';

type Props = {
  accountType: 1 | 2;
  profile?: UserProfile;
  selectedGymIds: number[];
  onGymsChange: (ids: number[]) => void;
  onError: (message: string) => void;
};

export function ProfileFormFields({ accountType, profile, selectedGymIds, onGymsChange, onError }: Props) {
  return (
    <>
      <ProfileFields accountType={accountType} profile={profile} />
      {accountType === 1 ? (
        <AthletePreferences profile={profile?.athlete_profile} />
      ) : (
        <SpecializationPicker
          defaultSelectedIds={profile?.trainer_profile?.specializations.map((item) => item.id)}
          onError={onError}
        />
      )}
      <GymPicker selectedGymIds={selectedGymIds} onChange={onGymsChange} onError={onError} />
      <WorkoutTimesFields times={profile?.preferred_workout_times || []} />
    </>
  );
}
