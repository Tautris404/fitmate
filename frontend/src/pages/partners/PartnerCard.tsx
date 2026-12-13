import { PhotoCard } from '../../components/profile/PhotoCard';
import { formatWorkoutTime } from '../../utils/workoutTimes';
import type { PartnerProfile } from '../../types/partners';
import styles from './PartnersPage.module.css';

type Props = { profile: PartnerProfile; leaving: 'left' | 'right' | null };

export function PartnerCard({ profile, leaving }: Props) {
  const leavingClass = leaving === 'left' ? styles.leaveLeft : leaving === 'right' ? styles.leaveRight : '';
  const years = profile.experience_years === 1 ? 'year' : 'years';

  return (
    // The wrapper plays the enter animation, the card the slide (see PartnersPage.module.css).
    <div className={styles.cardEnter}>
      <PhotoCard
        className={`${styles.swipeCard} ${leavingClass}`}
        images={profile.images}
        title={`${profile.first_name}, ${profile.age}`}
        details={`${profile.height} cm · ${profile.weight} kg · ${profile.experience_years} ${years} experience`}
        bio={profile.bio}
        tags={[
          ...profile.gyms.map((gym) => `${gym.name} · ${gym.address}`),
          ...profile.preferred_workout_times.map(formatWorkoutTime),
        ]}
      />
    </div>
  );
}
