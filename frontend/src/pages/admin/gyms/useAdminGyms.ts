import { useCallback, useEffect, useState } from 'react';
import { deleteGym, getGyms } from '../../../services/gymsApi';
import type { Gym } from '../../../types/gym';

const PAGE_SIZE = 10;

/** All gyms come from GET /gyms in one response, so paging happens here in the browser. */
export function useAdminGyms() {
  const [gyms, setGyms] = useState<Gym[] | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage('');
    getGyms()
      .then((result) => {
        if (active) setGyms([...result].sort((a, b) => a.id - b.id));
      })
      .catch((error) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : 'Could not load gyms. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const total = gyms?.length ?? 0;
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  // Deleting the last gym on the last page moves back one page.
  const currentPage = Math.min(page, totalPages);
  const pageItems = gyms?.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE) ?? [];

  const [deleting, setDeleting] = useState<Gym | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function confirmDelete() {
    if (!deleting || isDeleting) return false;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteGym(deleting.id);
      setDeleting(null);
      reload();
      return true;
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete the gym. Please try again.');
      return false;
    } finally {
      setIsDeleting(false);
    }
  }

  return {
    gyms,
    pageItems,
    page: currentPage,
    totalPages,
    total,
    setPage,
    isLoading,
    errorMessage,
    reload,
    deleting,
    startDelete: (gym: Gym) => {
      setDeleteError('');
      setDeleting(gym);
    },
    cancelDelete: () => setDeleting(null),
    confirmDelete,
    isDeleting,
    deleteError,
  };
}
