import { useEffect, useState } from 'react';
import { getMyProfile } from '../../services/profileApi';
import { ADMIN_ROLE, getSessionRole, useSession } from '../../state/session';
import type { UserProfile } from '../../types/profile';

export function useProfile() {
  const currentSession = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [attempt, setAttempt] = useState(0);
  const email = currentSession?.email;
  const isAdmin = getSessionRole(currentSession) === ADMIN_ROLE;

  useEffect(() => {
    if (!email || isAdmin) return;
    let active = true;
    setIsLoading(true);
    setErrorMessage('');

    getMyProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch((error) => {
        if (active)
          setErrorMessage(error instanceof Error ? error.message : 'Could not load your profile. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [email, isAdmin, attempt]);

  return {
    currentSession,
    profile,
    setProfile,
    isLoading,
    errorMessage,
    retry: () => setAttempt(attempt + 1),
  };
}
