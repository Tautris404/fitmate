import { useCallback, useEffect, useState } from 'react';
import { deleteUser, listUsers } from '../../../services/adminApi';
import type { AdminUserList, AdminUserListItem } from '../../../types/admin';

const PAGE_SIZE = 10;

export function useAdminUsers() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminUserList | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage('');

    listUsers(page, PAGE_SIZE)
      .then((result) => {
        if (!active) return;
        // Deleting the last user on a page leaves it empty: step back to the previous page.
        if (result.users.length === 0 && page > 1) setPage(page - 1);
        else setData(result);
      })
      .catch((error) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : 'Could not load users. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, reloadKey]);

  const [deleting, setDeleting] = useState<AdminUserListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function confirmDelete() {
    if (!deleting || isDeleting) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteUser(deleting.id);
      setDeleting(null);
      reload();
      return true;
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete the user. Please try again.');
      return false;
    } finally {
      setIsDeleting(false);
    }
  }

  return {
    page,
    setPage,
    data,
    isLoading,
    errorMessage,
    reload,
    deleting,
    startDelete: (user: AdminUserListItem) => {
      setDeleteError('');
      setDeleting(user);
    },
    cancelDelete: () => setDeleting(null),
    confirmDelete,
    isDeleting,
    deleteError,
  };
}
