import { DatePicker } from '../ui/DatePicker';
import { Dropdown } from '../ui/Dropdown';
import type { UserProfile } from '../../types/profile';
import styles from '../ui/Form.module.css';

type Props = {
  accountType: 1 | 2;
  profile?: UserProfile;
  title?: string;
};

export function ProfileFields(props: Props) {
  const { accountType, profile, title = 'Your profile' } = props;
  const athlete = profile?.athlete_profile;
  const trainer = profile?.trainer_profile;

  return (
    <section className={styles.section}>
      <h2>{title}</h2>

      <div className={styles.grid}>
        <label className={styles.field}>
          <span className={styles.required}>First name</span>
          <input
            name="first_name"
            required
            maxLength={50}
            autoComplete="given-name"
            defaultValue={profile?.first_name}
          />
        </label>

        <Dropdown
          id="gender"
          name="gender"
          label="Gender"
          required
          defaultValue={profile?.gender}
          placeholder="Select gender"
          options={[
            { value: 'male', label: 'Man' },
            { value: 'female', label: 'Woman' },
            { value: 'other', label: 'Other' },
          ]}
        />
      </div>

      {accountType === 1 && (
        <div key="athlete" className={styles.grid}>
          <DatePicker
            id="date-of-birth"
            name="date_of_birth"
            label="Date of birth"
            required
            defaultValue={athlete?.date_of_birth}
          />

          <label className={styles.field}>
            <span className={styles.required}>Training experience (years)</span>
            <input
              type="number"
              name="experience_years"
              required
              min="0"
              max="100"
              defaultValue={athlete?.experience_years ?? 0}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.required}>Height (cm)</span>
            <input
              type="number"
              name="height"
              required
              min="0.01"
              max="999.99"
              step="0.01"
              defaultValue={athlete?.height}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.required}>Weight (kg)</span>
            <input
              type="number"
              name="weight"
              required
              min="0.01"
              max="999.99"
              step="0.01"
              defaultValue={athlete?.weight}
            />
          </label>
        </div>
      )}

      {accountType === 2 && (
        <div key="trainer" className={styles.grid}>
          <label className={`${styles.field} ${styles.full}`}>
            <span className={styles.required}>Coaching experience (years)</span>
            <input
              type="number"
              name="work_experience_years"
              required
              min="0"
              max="100"
              defaultValue={trainer?.work_experience_years ?? 0}
            />
          </label>

          <label className={`${styles.field} ${styles.full}`}>
            <span className={styles.required}>Education & qualifications</span>
            <textarea name="education" required maxLength={255} defaultValue={trainer?.education} />
          </label>
        </div>
      )}

      <label className={styles.field}>
        About you (optional)
        <textarea name="bio" maxLength={1000} defaultValue={profile?.bio} />
      </label>
    </section>
  );
}
