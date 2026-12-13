import type { UserProfile } from '../../types/profile';
import { Icon } from '../../components/ui/Icon';
import { ProfileImage } from '../../components/profile/ProfileImage';
import styles from './ProfilePage.module.css';
import formStyles from '../../components/ui/Form.module.css';

export function ProfileOverview({ profile, onEdit }: { profile: UserProfile; onEdit: () => void }) {
  const athlete = profile.athlete_profile;

  return (
    <section className={styles.card}>
      <div className={styles.overview}>
        <ProfileImage
          className={styles.avatar}
          src={profile.images[0]?.image_url}
          alt={profile.first_name}
        />
        <div className={styles.identity}>
          <span className={styles.badge}>{athlete ? 'Athlete' : 'Personal trainer'}</span>
          <h2>{profile.first_name}</h2>
          <p>{profile.email}</p>
        </div>
        <button type="button" className={formStyles.secondaryButton} onClick={onEdit}>
          <Icon name="edit" width="18" height="18" />
          Edit profile
        </button>
      </div>
      {profile.bio && <p className={styles.bio}>{profile.bio}</p>}
      <div className={styles.infoRow}>
        <div className={`${styles.details} ${athlete ? '' : styles.trainerDetails}`}>
          {athlete ? (
            <>
              <span>
                <strong>{athlete.height} cm</strong>Height
              </span>
              <span>
                <strong>{athlete.weight} kg</strong>Weight
              </span>
              <span>
                <strong>{athlete.experience_years} years</strong>Training experience
              </span>
            </>
          ) : (
            <>
              <span>
                <strong>{profile.trainer_profile?.work_experience_years} years</strong>Coaching
                experience
              </span>
              <span>
                <strong>
                  {profile.trainer_profile?.specializations.map((item) => item.name).join(', ') ||
                    'Not specified'}
                </strong>
                Specializations
              </span>
            </>
          )}
        </div>
        {profile.gyms.length > 0 && (
          <div className={styles.tags}>
            {profile.gyms.map((gym) => (
              <span key={gym.id}>
                {gym.name} · {gym.address}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
