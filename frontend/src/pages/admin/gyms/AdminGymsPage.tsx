import { useState } from 'react';
import { FormError } from '../../../components/ui/FormError';
import { Icon } from '../../../components/ui/Icon';
import { Modal } from '../../../components/ui/Modal';
import { Pagination } from '../../../components/ui/Pagination';
import type { Gym } from '../../../types/gym';
import { useAdminGyms } from './useAdminGyms';
import { GymFormModal } from './GymFormModal';
import styles from '../AdminPage.module.css';
import formStyles from '../../../components/ui/Form.module.css';

export function AdminGymsPage() {
  const gyms = useAdminGyms();
  const [notice, setNotice] = useState('');
  // null: no dialog, 'new': create, Gym: edit that gym.
  const [editing, setEditing] = useState<Gym | 'new' | null>(null);

  async function handleDelete() {
    const name = gyms.deleting?.name;
    if (await gyms.confirmDelete()) setNotice(`${name} was deleted.`);
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.heading}>
        <h1>Gyms</h1>
        <button type="button" className={formStyles.submit} onClick={() => setEditing('new')}>
          <Icon name="dumbbell" width="20" height="20" />
          Create gym
        </button>
      </div>

      {notice && <p className={formStyles.success}>{notice}</p>}

      <section className={styles.card}>
        {gyms.errorMessage && (
          <div className={styles.state}>
            <FormError message={gyms.errorMessage} />
            <button type="button" className={formStyles.secondaryButton} onClick={gyms.reload}>
              Try again
            </button>
          </div>
        )}

        {!gyms.errorMessage && !gyms.gyms && gyms.isLoading && (
          <p className={formStyles.help}>Loading gyms…</p>
        )}

        {!gyms.errorMessage && gyms.gyms && (
          <>
            {gyms.total === 0 ? (
              <p className={formStyles.help}>No gyms yet.</p>
            ) : (
              <ul className={`${styles.list} ${gyms.isLoading ? styles.loading : ''}`}>
                {gyms.pageItems.map((gym) => (
                  <li key={gym.id} className={styles.row}>
                    <div className={styles.identity}>
                      <strong>{gym.name}</strong>
                      <span>{gym.address}</span>
                    </div>
                    <span className={styles.badge}>{gym.city}</span>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={formStyles.secondaryButton}
                        onClick={() => setEditing(gym)}
                      >
                        <Icon name="edit" width="18" height="18" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`${formStyles.secondaryButton} ${formStyles.dangerButton}`}
                        onClick={() => gyms.startDelete(gym)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className={styles.pagination}>
              <span className={styles.muted}>
                {gyms.total} gyms · {gyms.totalPages} {gyms.totalPages === 1 ? 'page' : 'pages'}
              </span>
              <Pagination
                page={gyms.page}
                totalPages={gyms.totalPages}
                disabled={gyms.isLoading}
                onChange={gyms.setPage}
              />
            </div>
          </>
        )}
      </section>

      {editing !== null && (
        <GymFormModal
          gym={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setNotice(`${saved.name} was ${editing === 'new' ? 'created' : 'updated'}.`);
            setEditing(null);
            gyms.reload();
          }}
        />
      )}

      {gyms.deleting && (
        <Modal title="Delete gym" onClose={gyms.cancelDelete} busy={gyms.isDeleting}>
          <div className={formStyles.form}>
            <p className={formStyles.confirmText}>
              Delete <strong>{gyms.deleting.name}</strong> ({gyms.deleting.address},{' '}
              {gyms.deleting.city})? It will also be removed from every user profile that lists it.
              This cannot be undone.
            </p>
            <div className={formStyles.actions}>
              <button
                type="button"
                className={formStyles.secondaryButton}
                disabled={gyms.isDeleting}
                onClick={gyms.cancelDelete}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`${formStyles.secondaryButton} ${formStyles.dangerButton}`}
                disabled={gyms.isDeleting}
                onClick={() => void handleDelete()}
              >
                {gyms.isDeleting ? 'Deleting…' : 'Delete gym'}
              </button>
            </div>
            <FormError message={gyms.deleteError} />
          </div>
        </Modal>
      )}
    </div>
  );
}
