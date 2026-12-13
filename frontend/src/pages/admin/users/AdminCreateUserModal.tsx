import { ProfileFormFields } from '../../../components/profile/ProfileFormFields';
import { useState, type FormEvent } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { FormError } from '../../../components/ui/FormError';
import { AccountTypeFields } from '../../../components/account/AccountTypeFields';
import { AccountDetailsFields } from '../../../components/account/AccountDetailsFields';
import { AccountPhotos } from '../../../components/account/AccountPhotos';
import { getRegistrationData, getRegistrationError } from '../../../utils/registrationForm';
import { createUser } from '../../../services/adminApi';
import styles from '../../../components/ui/Form.module.css';

type Props = {
  onCreated: (firstName: string) => void;
  onClose: () => void;
};

/** Same fields as registration, sent to the administrator endpoint POST /users. */
export function AdminCreateUserModal({ onCreated, onClose }: Props) {
  const [accountType, setAccountType] = useState<1 | 2>(1);
  const [selectedGymIds, setSelectedGymIds] = useState<number[]>([]);
  const [photos, setPhotos] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const validationError = getRegistrationError(event.currentTarget, photos);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const data = getRegistrationData(new FormData(event.currentTarget), accountType, selectedGymIds);
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await createUser(data, photos);
      onCreated(data.first_name);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not create the user. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title="Create user" onClose={onClose} busy={isSubmitting}>
      <form onSubmit={handleSubmit} noValidate>
        <fieldset className={`${styles.fieldset} ${styles.form}`} disabled={isSubmitting}>
          <AccountTypeFields title="Account type" accountType={accountType} onChange={setAccountType} />
          <AccountDetailsFields />
          <ProfileFormFields
            accountType={accountType}
            selectedGymIds={selectedGymIds}
            onGymsChange={setSelectedGymIds}
            onError={setErrorMessage}
          />
          <AccountPhotos photos={photos} onChange={setPhotos} onError={setErrorMessage} />

          <div className={styles.actions}>
            <button type="button" className={styles.secondaryButton} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.submit}>
              {isSubmitting ? 'Creating user…' : 'Create user'}
            </button>
          </div>

          <FormError message={errorMessage} />
        </fieldset>
      </form>
    </Modal>
  );
}
