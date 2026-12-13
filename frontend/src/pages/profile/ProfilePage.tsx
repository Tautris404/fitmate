import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { FormError } from '../../components/ui/FormError';
import { ProfileOverview } from './ProfileOverview';
import { ProfilePhotos } from './ProfilePhotos';
import { ProfileReviews } from './ProfileReviews';
import { EditProfileModal } from './EditProfileModal';
import { EditPhotosModal } from './EditPhotosModal';
import { useProfile } from './useProfile';
import { ADMIN_ROLE, getSessionRole } from '../../state/session';
import styles from './ProfilePage.module.css';
import formStyles from '../../components/ui/Form.module.css';

export function ProfilePage() {
  const { currentSession, profile, setProfile, isLoading, errorMessage, retry } = useProfile();
  const [editor, setEditor] = useState<'profile' | 'photos' | null>(null);

  if (!currentSession) return <Navigate to="/login" replace />;
  // Administrators have no athlete or trainer profile; their home is the user list.
  if (getSessionRole(currentSession) === ADMIN_ROLE) return <Navigate to="/users" replace />;

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.heading}>
        <h1>My profile</h1>
      </div>
      {isLoading && <p className={formStyles.help}>Loading your profile…</p>}
      {errorMessage && (
        <section className={styles.card}>
          <FormError message={errorMessage} />
          <button type="button" className={formStyles.secondaryButton} onClick={retry}>
            Try again
          </button>
        </section>
      )}
      {!isLoading && !errorMessage && profile && (
        <>
          <ProfileOverview profile={profile} onEdit={() => setEditor('profile')} />
          <ProfilePhotos images={profile.images} onEdit={() => setEditor('photos')} />
          {profile.trainer_profile && <ProfileReviews />}
          {editor === 'profile' && (
            <EditProfileModal
              profile={profile}
              onSaved={setProfile}
              onClose={() => setEditor(null)}
            />
          )}
          {editor === 'photos' && (
            <EditPhotosModal
              profile={profile}
              onSaved={setProfile}
              onClose={() => setEditor(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
