import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../services/apiClient';
import { getGyms } from '../../services/gymsApi';
import { getGymTrainers, likeTrainer } from '../../services/trainersApi';
import type { Gym } from '../../types/gym';
import type { TrainerPage } from '../../types/trainers';

export function useTrainers() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [gymId, setGymId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<TrainerPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const [likeError, setLikeError] = useState('');
  const [liking, setLiking] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getGyms()
      .then((allGyms) => {
        if (!active) return;
        setGyms(allGyms);
        setGymId(allGyms[0]?.id ?? null);
        if (allGyms.length === 0) setIsLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        setErrorMessage(error instanceof Error ? error.message : 'Could not load gyms. Please try again.');
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (gymId === null) return;
    let active = true;
    setIsLoading(true);
    setErrorMessage('');
    getGymTrainers(gymId, page)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((error) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : 'Could not load trainers. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [gymId, page, reloadKey]);

  /** Likes cannot be undone; an already-liked trainer (409) is simply shown as liked. */
  async function like(trainerId: number) {
    if (liking !== null) return;
    setLiking(trainerId);
    setLikeError('');
    try {
      await likeTrainer(trainerId);
      markLiked(trainerId);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) markLiked(trainerId);
      else setLikeError(error instanceof Error ? error.message : 'Could not like the trainer. Please try again.');
    } finally {
      setLiking(null);
    }
  }

  function markLiked(trainerId: number) {
    setData((current) =>
      current && {
        ...current,
        trainers: current.trainers.map((trainer) => (trainer.id === trainerId ? { ...trainer, liked: true } : trainer)),
      },
    );
  }

  return {
    gyms,
    gymId,
    selectGym: (id: number) => {
      setGymId(id);
      setPage(1);
    },
    page,
    setPage,
    data,
    isLoading,
    errorMessage,
    reload,
    like,
    liking,
    likeError,
  };
}
