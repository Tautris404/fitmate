import type { ChangeEvent } from 'react';
import { usePhotoPreviews } from '../../hooks/usePhotoPreviews';
import { PhotoUploadTile } from '../ui/PhotoUploadTile';
import { getPhotoError, MAX_PROFILE_IMAGES } from '../../utils/photos';
import styles from '../ui/Form.module.css';

type Props = {
  photos: File[];
  onChange: (photos: File[]) => void;
  onError: (message: string) => void;
};

export function AccountPhotos(props: Props) {
  const { photos, onChange, onError } = props;
  const photoPreviews = usePhotoPreviews(photos);

  function handlePhotoChange(index: number, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    const photoError = getPhotoError(file);
    if (photoError) {
      onError(photoError);
      return;
    }

    const updatedPhotos = [...photos];
    updatedPhotos[index] = file;

    onChange(updatedPhotos);
  }

  function removePhoto(index: number) {
    onChange(photos.filter((_, photoIndex) => photoIndex !== index));
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.required}>Profile photos</h2>
      <p className={styles.help}>
        Add 1–{MAX_PROFILE_IMAGES} photos. JPG, PNG or WebP, up to 10 MB each. Click a photo to
        replace it.
      </p>

      <div className={styles.photoSlots}>
        {Array.from({ length: MAX_PROFILE_IMAGES }, (_, index) => {
          const hasPhoto = index < photos.length;
          // Any empty slot adds the photo right after the existing ones, so there are no gaps.
          const targetIndex = hasPhoto ? index : photos.length;

          return (
            <PhotoUploadTile
              key={index}
              title={hasPhoto ? `Replace photo ${index + 1}` : 'Add photo'}
              preview={hasPhoto ? photoPreviews[index] : undefined}
              onChange={(event) => handlePhotoChange(targetIndex, event)}
              onRemove={hasPhoto ? () => removePhoto(index) : undefined}
            />
          );
        })}
      </div>
    </section>
  );
}
