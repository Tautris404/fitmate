import { ProfileFormFields } from '../../../components/profile/ProfileFormFields';
import { Modal } from '../../../components/ui/Modal';
import { FormError } from '../../../components/ui/FormError';
import { PhotoManager } from '../../../components/profile/PhotoManager';
import { addUserImage, deleteUserImage, getUser } from '../../../services/adminApi';
import type { AdminUserDetails } from '../../../types/admin';
import { useEditPhotos } from '../../../hooks/useEditPhotos';
import { useAdminUser } from './useAdminUser';
import styles from '../../../components/ui/Form.module.css';

type Props = {
  userId: number;
  onSaved: (user: AdminUserDetails) => void;
  onClose: () => void;
};

export function AdminEditUserModal({ userId, onSaved, onClose }: Props) {
  const editor = useAdminUser(userId, onSaved);
  const { user } = editor;

  return (
    <Modal title="Edit user" onClose={onClose} busy={editor.isSaving}>
      {editor.loadError && (
        <div className={styles.form}>
          <FormError message={editor.loadError} />
          <div className={styles.actions}>
            <button type="button" className={styles.secondaryButton} onClick={onClose}>
              Close
            </button>
            <button type="button" className={styles.submit} onClick={editor.retry}>
              Try again
            </button>
          </div>
        </div>
      )}

      {!editor.loadError && !user && <p className={styles.help}>Loading user…</p>}

      {user && <EditUserForm editor={editor} user={user} onClose={onClose} />}
    </Modal>
  );
}

type FormProps = {
  editor: ReturnType<typeof useAdminUser>;
  user: AdminUserDetails;
  onClose: () => void;
};

function EditUserForm({ editor, user, onClose }: FormProps) {
  const accountType = user.athlete_profile ? 1 : 2;
  const photos = useEditPhotos(user, editor.setUser, {
    add: (file: File) => addUserImage(user.id, file),
    remove: (imageId: number) => deleteUserImage(user.id, imageId),
    reload: () => getUser(user.id),
  });
  const busy = editor.isSaving || photos.isSaving;

  return (
    <form onSubmit={editor.handleSubmit} noValidate>
      <fieldset className={`${styles.fieldset} ${styles.form}`} disabled={editor.isSaving}>
        <ProfileFormFields
          accountType={accountType}
          profile={user}
          selectedGymIds={editor.selectedGymIds}
          onGymsChange={editor.setSelectedGymIds}
          onError={editor.setErrorMessage}
        />

        <section className={styles.section}>
          <h2>New password (optional)</h2>
          <p className={styles.help}>Leave empty to keep the current password.</p>
          <div className={styles.grid}>
            <label className={styles.field}>
              <span>New password</span>
              <input type="password" name="new_password" minLength={8} autoComplete="new-password" />
            </label>
            <label className={styles.field}>
              <span>Confirm new password</span>
              <input
                type="password"
                name="confirm_new_password"
                minLength={8}
                autoComplete="new-password"
              />
            </label>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Profile photos</h2>
          <PhotoManager
            images={user.images}
            isSaving={photos.isSaving}
            onAdd={(file) => void photos.addPhoto(file)}
            onRemove={(imageId) => void photos.removePhoto(imageId)}
          />
          <FormError message={photos.errorMessage} />
        </section>

        <div className={styles.actions}>
          <button type="button" className={styles.secondaryButton} disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={styles.submit} disabled={busy}>
            {editor.isSaving ? 'Saving…' : 'Save changes'}
          </button>
        </div>

        <FormError message={editor.errorMessage} />
      </fieldset>
    </form>
  );
}
