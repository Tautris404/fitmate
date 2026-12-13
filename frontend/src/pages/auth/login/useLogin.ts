import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithPassword } from '../../../services/authApi';
import { ADMIN_ROLE, getSessionRole, startSession, useSession } from '../../../state/session';
import { getFormError } from '../../../utils/forms';

export function useLogin() {
  const navigate = useNavigate();
  const currentSession = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const validationError = getFormError(event.currentTarget);
    if (validationError !== '') {
      setErrorMessage(validationError);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '');

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const tokens = await loginWithPassword(email, password);
      startSession(tokens, email);
      const role = getSessionRole({ accessToken: tokens.access_token, refreshToken: tokens.refresh_token, email });
      navigate(role === ADMIN_ROLE ? '/users' : '/profile', { replace: true });
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Could not log in. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    currentSession,
    isSubmitting,
    errorMessage,
    handleSubmit,
  };
}
