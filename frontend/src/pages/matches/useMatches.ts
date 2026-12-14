import { useEffect, useState } from 'react';
import { getMatches } from '../../services/matchesApi';
import type { Match } from '../../types/match';

export function useMatches() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage('');
    getMatches()
      .then((items) => {
        if (active) setMatches(items);
      })
      .catch((error) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : 'Could not load matches. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [reloadKey]);

  return { matches, isLoading, errorMessage, retry: () => setReloadKey((key) => key + 1) };
}
