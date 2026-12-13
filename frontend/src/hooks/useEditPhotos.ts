import { useState } from 'react';
import { getPhotoError, MAX_PROFILE_IMAGES } from '../utils/photos';
import type { UserProfile } from '../types/profile';

/** API calls for one user's photos: the user's own (/users/me) or any user's as administrator. */
export type PhotoActions<T extends UserProfile> = {
  add: (file: File) => Promise<void>;
  remove: (imageId: number) => Promise<void>;
  reload: () => Promise<T>;
};

export function useEditPhotos<T extends UserProfile>(
  profile: T,
  onSaved: (profile: T) => void,
  actions: PhotoActions<T>,
) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function addPhoto(file: File) {
    if (isSaving) return;
    const error = getPhotoError(file);
    if (error) {
      setErrorMessage(error);
      return;
    }
    if (profile.images.length >= MAX_PROFILE_IMAGES) {
      setErrorMessage(`You can have up to ${MAX_PROFILE_IMAGES} photos.`);
      return;
    }
    await changePhotos(() => actions.add(file));
  }

  async function removePhoto(id: number) {
    if (isSaving) return;
    if (profile.images.length <= 1) {
      setErrorMessage('Keep at least one profile photo.');
      return;
    }
    await changePhotos(() => actions.remove(id));
  }

  async function changePhotos(action: () => Promise<void>) {
    setIsSaving(true);
    try {
      await action();
      onSaved(await actions.reload());
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not update the photos. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }

  return { isSaving, errorMessage, setErrorMessage, addPhoto, removePhoto };
}
