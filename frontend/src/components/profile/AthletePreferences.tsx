import type { AthleteProfile } from '../../types/profile';
import { Dropdown } from '../ui/Dropdown';
import styles from '../ui/Form.module.css';

type Preferences = Pick<
  AthleteProfile,
  'min_age' | 'max_age' | 'preferred_gender' | 'min_experience' | 'max_experience'
>;

// Widest range: the starting values for a new account.
const defaultPreferences: Preferences = {
  min_age: 0,
  max_age: 100,
  preferred_gender: 'all',
  min_experience: 0,
  max_experience: 100,
};

export function AthletePreferences({ profile = defaultPreferences }: { profile?: Preferences }) {
  return (
    <section className={styles.section}>
      <h2>Partner preferences</h2>
      <div className={styles.grid}>
        <label className={styles.field}>
          <span className={styles.required}>Minimum age</span>
          <input
            required
            name="min_age"
            type="number"
            min="0"
            max="100"
            defaultValue={profile.min_age}
          />
        </label>
        <label className={styles.field}>
          <span className={styles.required}>Maximum age</span>
          <input
            required
            name="max_age"
            type="number"
            min="0"
            max="100"
            defaultValue={profile.max_age}
          />
        </label>
        <label className={styles.field}>
          <span className={styles.required}>Minimum experience (years)</span>
          <input
            required
            name="min_experience"
            type="number"
            min="0"
            max="100"
            defaultValue={profile.min_experience}
          />
        </label>
        <label className={styles.field}>
          <span className={styles.required}>Maximum experience (years)</span>
          <input
            required
            name="max_experience"
            type="number"
            min="0"
            max="100"
            defaultValue={profile.max_experience}
          />
        </label>
        <Dropdown
          id="preferred-gender"
          name="preferred_gender"
          label="Preferred gender"
          required
          defaultValue={profile.preferred_gender}
          options={[
            { value: 'all', label: 'Any' },
            { value: 'male', label: 'Man' },
            { value: 'female', label: 'Woman' },
            { value: 'other', label: 'Other' },
          ]}
        />
      </div>
    </section>
  );
}
