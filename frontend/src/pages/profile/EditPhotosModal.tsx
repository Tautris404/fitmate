import type { UserProfile } from '../../types/profile';
import { Modal } from '../../components/ui/Modal';
import { FormError } from '../../components/ui/FormError';
import { PhotoManager } from '../../components/profile/PhotoManager';
import { addMyImage, deleteMyImage, getMyProfile } from '../../services/profileApi';
import { useEditPhotos } from '../../hooks/useEditPhotos';
import formStyles from '../../components/ui/Form.module.css';

type Props = { profile: UserProfile; onSaved: (profile: UserProfile) => void; onClose: () => void };

const myPhotos = { add: addMyImage, remove: deleteMyImage, reload: getMyProfile };

export function EditPhotosModal({ profile, onSaved, onClose }: Props) {
  const { isSaving, errorMessage, addPhoto, removePhoto } = useEditPhotos(profile, onSaved, myPhotos);

  return (
    <Modal title="Edit photos" onClose={onClose} busy={isSaving}>
      <div className={formStyles.form}>
        <section className={formStyles.section}>
          <PhotoManager
            images={profile.images}
            isSaving={isSaving}
            onAdd={(file) => void addPhoto(file)}
            onRemove={(imageId) => void removePhoto(imageId)}
          />
        </section>

        <button type="button" className={formStyles.submit} disabled={isSaving} onClick={onClose}>
          Finish
        </button>

        <FormError message={errorMessage} />
      </div>
    </Modal>
  );
}
