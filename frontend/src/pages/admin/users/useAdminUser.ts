import { useEffect, useState, type FormEvent } from 'react';
import { getUser, updateUser } from '../../../services/adminApi';
import { getProfileFormData } from '../../../utils/profileForm';
import { getFormError } from '../../../utils/forms';
import type { AdminUserDetails } from '../../../types/admin';

/** Loads one user for the admin edit dialog and saves the form through PUT /users/{id}. */
export function useAdminUser(userId: number, onSaved: (user: AdminUserDetails) => void) {
  const [user, setUser] = useState<AdminUserDetails | null>(null);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [selectedGymIds, setSelectedGymIds] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    setLoadError('');
    getUser(userId)
      .then((data) => {
        if (!active) return;
        setUser(data);
        setSelectedGymIds(data.gyms.map((gym) => gym.id));
      })
      .catch((error) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load the user. Please try again.');
      });
    return () => {
      active = false;
    };
  }, [userId, attempt]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || isSaving) return;

    const form = event.currentTarget;
    const fieldError = getFormError(form);
    if (fieldError) {
      setErrorMessage(fieldError);
      return;
    }

    const formData = new FormData(form);
    const password = String(formData.get('new_password') || '');
    if (password !== String(formData.get('confirm_new_password') || '')) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    const accountType = user.athlete_profile ? 1 : 2;
    const data = getProfileFormData(formData, accountType, selectedGymIds, user);

    setIsSaving(true);
    setErrorMessage('');
    try {
      await updateUser(user.id, password ? { ...data, password } : data);
      onSaved(await getUser(user.id));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save the changes. Please try again.');
      setIsSaving(false);
    }
  }

  return {
    user,
    setUser,
    loadError,
    retry: () => setAttempt((value) => value + 1),
    selectedGymIds,
    setSelectedGymIds,
    isSaving,
    errorMessage,
    setErrorMessage,
    handleSubmit,
  };
}
