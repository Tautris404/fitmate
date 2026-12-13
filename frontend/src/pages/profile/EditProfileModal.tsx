import { ProfileFormFields } from '../../components/profile/ProfileFormFields';
import type { UserProfile } from '../../types/profile';
import { Modal } from '../../components/ui/Modal';
import { FormError } from '../../components/ui/FormError';
import { useEditProfile } from './useEditProfile';
import styles from '../../components/ui/Form.module.css';

type Props = { profile: UserProfile; onSaved: (profile: UserProfile) => void; onClose: () => void };

export function EditProfileModal({ profile, onSaved, onClose }: Props) {
  const form = useEditProfile(profile, onSaved, onClose);

  return (
    <Modal title="Edit profile" onClose={onClose} busy={form.isSaving}>
      <form onSubmit={form.handleSubmit} noValidate>
        <fieldset className={`${styles.fieldset} ${styles.form}`} disabled={form.isSaving}>
          <ProfileFormFields
            accountType={profile.athlete_profile ? 1 : 2}
            profile={profile}
            selectedGymIds={form.selectedGymIds}
            onGymsChange={form.setSelectedGymIds}
            onError={form.setErrorMessage}
          />
          <div className={styles.actions}>
            <button type="button" className={styles.secondaryButton} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.submit}>
              {form.isSaving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
          <FormError message={form.errorMessage} />
        </fieldset>
      </form>
    </Modal>
  );
}
