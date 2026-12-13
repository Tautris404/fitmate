import { useState, type FormEvent } from 'react';
import { getMyProfile, updateMyProfile } from '../../services/profileApi';
import type { UserProfile } from '../../types/profile';
import { getFormError } from '../../utils/forms';
import { getProfileFormData } from '../../utils/profileForm';

export function useEditProfile(
  profile: UserProfile,
  onSaved: (profile: UserProfile) => void,
  onClose: () => void,
) {
  const [selectedGymIds, setSelectedGymIds] = useState(profile.gyms.map((gym) => gym.id));
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const form = event.currentTarget;
    const error = getFormError(form);
    if (error) {
      setErrorMessage(error);
      return;
    }
    const accountType = profile.athlete_profile ? 1 : 2;
    const data = getProfileFormData(new FormData(form), accountType, selectedGymIds, profile);

    setIsSaving(true);
    setErrorMessage('');
    try {
      await updateMyProfile(data);
      onSaved(await getMyProfile());
      onClose();
    } catch (reason) {
      setErrorMessage(reason instanceof Error ? reason.message : 'Could not save your profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }

  return {
    selectedGymIds,
    setSelectedGymIds,
    isSaving,
    errorMessage,
    setErrorMessage,
    handleSubmit,
  };
}
