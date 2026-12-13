import type { UserImage } from '../../types/profile';
import { MAX_PROFILE_IMAGES } from '../../utils/photos';
import { Icon } from '../ui/Icon';
import { PhotoUploadTile } from '../ui/PhotoUploadTile';
import { ProfileImage } from './ProfileImage';
import styles from '../ui/Form.module.css';

type Props = {
  images: UserImage[];
  isSaving: boolean;
  onAdd: (file: File) => void;
  onRemove: (imageId: number) => void;
};

/** Saved profile photos with remove buttons and empty "+" slots; changes are saved immediately. */
export function PhotoManager({ images, isSaving, onAdd, onRemove }: Props) {
  const emptySlots = Math.max(0, MAX_PROFILE_IMAGES - images.length);

  return (
    <>
      <p className={styles.help}>
        Add 1–{MAX_PROFILE_IMAGES} photos. JPG, PNG or WebP, up to 10 MB each.
      </p>

      <div className={styles.photoSlots}>
        {images.map((image, index) => (
          <div key={image.id} className={styles.photoTile}>
            <div className={styles.photoSlot}>
              <ProfileImage src={image.image_url} alt={`Profile photo ${index + 1}`} />
            </div>
            <button
              type="button"
              className={styles.photoRemove}
              aria-label="Remove photo"
              disabled={isSaving}
              onClick={() => onRemove(image.id)}
            >
              <Icon name="close" width="14" height="14" strokeWidth="2" />
            </button>
          </div>
        ))}

        {Array.from({ length: emptySlots }, (_, index) => (
          <PhotoUploadTile
            key={`empty-${index}`}
            title="Add photo"
            disabled={isSaving}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) onAdd(file);
            }}
          />
        ))}
      </div>

      {isSaving && <p className={styles.help}>Updating photos…</p>}
    </>
  );
}
