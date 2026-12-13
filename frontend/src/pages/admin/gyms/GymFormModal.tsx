import { useState, type FormEvent } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { FormError } from '../../../components/ui/FormError';
import { createGym, updateGym } from '../../../services/gymsApi';
import { getFormError } from '../../../utils/forms';
import type { Gym, GymInput } from '../../../types/gym';
import styles from '../../../components/ui/Form.module.css';

type Props = {
  /** The gym to edit; without it the dialog creates a new gym. */
  gym?: Gym;
  onSaved: (gym: GymInput) => void;
  onClose: () => void;
};

export function GymFormModal({ gym, onSaved, onClose }: Props) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const isEditing = Boolean(gym);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const form = event.currentTarget;
    const fieldError = getFormError(form);
    if (fieldError) {
      setErrorMessage(fieldError);
      return;
    }

    const data = new FormData(form);
    const input: GymInput = {
      name: String(data.get('name') || '').trim(),
      address: String(data.get('address') || '').trim(),
      city: String(data.get('city') || '').trim(),
    };

    setIsSaving(true);
    setErrorMessage('');
    try {
      if (gym) await updateGym(gym.id, input);
      else await createGym(input);
      onSaved(input);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save the gym. Please try again.');
      setIsSaving(false);
    }
  }

  return (
    <Modal title={isEditing ? 'Edit gym' : 'Create gym'} onClose={onClose} busy={isSaving}>
      <form onSubmit={handleSubmit} noValidate>
        <fieldset className={`${styles.fieldset} ${styles.form}`} disabled={isSaving}>
          <section className={styles.section}>
            <div className={styles.grid}>
              <label className={`${styles.field} ${styles.full}`}>
                <span className={styles.required}>Name</span>
                <input name="name" required maxLength={100} defaultValue={gym?.name} />
              </label>
              <label className={styles.field}>
                <span className={styles.required}>Address</span>
                <input name="address" required maxLength={255} defaultValue={gym?.address} />
              </label>
              <label className={styles.field}>
                <span className={styles.required}>City</span>
                <input name="city" required maxLength={100} defaultValue={gym?.city} />
              </label>
            </div>
          </section>

          <div className={styles.actions}>
            <button type="button" className={styles.secondaryButton} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.submit}>
              {isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Create gym'}
            </button>
          </div>

          <FormError message={errorMessage} />
        </fieldset>
      </form>
    </Modal>
  );
}
