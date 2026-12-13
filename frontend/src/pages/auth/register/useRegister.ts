import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithPassword, registerAccount } from '../../../services/authApi';
import { startSession, useSession } from '../../../state/session';
import { getRegistrationData, getRegistrationError } from '../../../utils/registrationForm';

export function useRegister() {
  const navigate = useNavigate();
  const currentSession = useSession();

  const [accountType, setAccountType] = useState<1 | 2>(1);
  const [selectedGymIds, setSelectedGymIds] = useState<number[]>([]);
  const [photos, setPhotos] = useState<File[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [registrationComplete, setRegistrationComplete] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const formElement = event.currentTarget;
    const validationError = getRegistrationError(formElement, photos);

    if (validationError !== '') {
      setErrorMessage(validationError);
      return;
    }

    const formData = new FormData(formElement);
    const registrationData = getRegistrationData(formData, accountType, selectedGymIds);

    setIsSubmitting(true);
    setErrorMessage('');

    let accountCreated = false;

    try {
      await registerAccount(registrationData, photos);
      accountCreated = true;

      const tokens = await loginWithPassword(registrationData.email, registrationData.password);
      startSession(tokens, registrationData.email);
      navigate('/profile', { replace: true });
    } catch (error) {
      if (accountCreated) {
        setRegistrationComplete(true);
        setErrorMessage('Your account was created. Please log in to continue.');
      } else if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Could not create your account. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    currentSession,
    accountType,
    setAccountType,
    selectedGymIds,
    setSelectedGymIds,
    photos,
    setPhotos,
    isSubmitting,
    errorMessage,
    setErrorMessage,
    registrationComplete,
    handleSubmit,
  };
}
