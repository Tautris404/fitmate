import { useState } from 'react';
import { FormError } from '../../../components/ui/FormError';
import { Icon } from '../../../components/ui/Icon';
import { Modal } from '../../../components/ui/Modal';
import { Pagination } from '../../../components/ui/Pagination';
import { roleLabels } from '../../../types/admin';
import { useAdminUsers } from './useAdminUsers';
import { AdminEditUserModal } from './AdminEditUserModal';
import { AdminCreateUserModal } from './AdminCreateUserModal';
import styles from '../AdminPage.module.css';
import formStyles from '../../../components/ui/Form.module.css';

export function AdminUsersPage() {
  const users = useAdminUsers();
  const [notice, setNotice] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  async function handleDelete() {
    const name = users.deleting?.first_name;
    if (await users.confirmDelete()) setNotice(`${name} was deleted.`);
  }

  const data = users.data;

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.heading}>
        <h1>Users</h1>
        <button type="button" className={formStyles.submit} onClick={() => setIsCreating(true)}>
          <Icon name="userPlus" width="20" height="20" />
          Create user
        </button>
      </div>

      {notice && <p className={formStyles.success}>{notice}</p>}

      <section className={styles.card}>
        {users.errorMessage && (
          <div className={styles.state}>
            <FormError message={users.errorMessage} />
            <button type="button" className={formStyles.secondaryButton} onClick={users.reload}>
              Try again
            </button>
          </div>
        )}

        {!users.errorMessage && !data && users.isLoading && (
          <p className={formStyles.help}>Loading users…</p>
        )}

        {!users.errorMessage && data && (
          <>
            {data.users.length === 0 ? (
              <p className={formStyles.help}>No users yet.</p>
            ) : (
              <ul className={`${styles.list} ${users.isLoading ? styles.loading : ''}`}>
                {data.users.map((user) => {
                  const isAdmin = user.role_name === 'administrator';
                  return (
                    <li key={user.id} className={styles.row}>
                      <div className={styles.identity}>
                        <strong>{user.first_name}</strong>
                        <span>{user.email}</span>
                      </div>
                      <span className={styles.badge}>{roleLabels[user.role_name] ?? user.role_name}</span>
                      <div className={styles.actions}>
                        {/* Administrator accounts cannot be changed through the admin endpoints. */}
                        <button
                          type="button"
                          className={formStyles.secondaryButton}
                          disabled={isAdmin}
                          onClick={() => setEditingId(user.id)}
                        >
                          <Icon name="edit" width="18" height="18" />
                          Edit
                        </button>
                        <button
                          type="button"
                          className={`${formStyles.secondaryButton} ${formStyles.dangerButton}`}
                          disabled={isAdmin}
                          onClick={() => users.startDelete(user)}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className={styles.pagination}>
              <span className={styles.muted}>
                {data.total} users · {Math.max(data.total_pages, 1)} {data.total_pages === 1 ? 'page' : 'pages'}
              </span>
              <Pagination
                page={data.page}
                totalPages={data.total_pages}
                disabled={users.isLoading}
                onChange={users.setPage}
              />
            </div>
          </>
        )}
      </section>

      {isCreating && (
        <AdminCreateUserModal
          onClose={() => setIsCreating(false)}
          onCreated={(firstName) => {
            setIsCreating(false);
            setNotice(`${firstName} was created.`);
            users.reload();
          }}
        />
      )}

      {editingId !== null && (
        <AdminEditUserModal
          userId={editingId}
          onClose={() => setEditingId(null)}
          onSaved={(saved) => {
            setEditingId(null);
            setNotice(`${saved.first_name} was updated.`);
            users.reload();
          }}
        />
      )}

      {users.deleting && (
        <Modal title="Delete user" onClose={users.cancelDelete} busy={users.isDeleting}>
          <div className={formStyles.form}>
            <p className={formStyles.confirmText}>
              Delete <strong>{users.deleting.first_name}</strong> ({users.deleting.email})? Their
              profile, photos, matches and messages will be permanently removed. This cannot be undone.
            </p>
            <div className={formStyles.actions}>
              <button
                type="button"
                className={formStyles.secondaryButton}
                disabled={users.isDeleting}
                onClick={users.cancelDelete}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`${formStyles.secondaryButton} ${formStyles.dangerButton}`}
                disabled={users.isDeleting}
                onClick={() => void handleDelete()}
              >
                {users.isDeleting ? 'Deleting…' : 'Delete user'}
              </button>
            </div>
            <FormError message={users.deleteError} />
          </div>
        </Modal>
      )}
    </div>
  );
}
