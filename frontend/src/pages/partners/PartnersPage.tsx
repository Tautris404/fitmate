import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { FormError } from '../../components/ui/FormError';
import { Icon } from '../../components/ui/Icon';
import { Modal } from '../../components/ui/Modal';
import { getSessionRole, useSession } from '../../state/session';
import { ProfileImage } from '../../components/profile/ProfileImage';
import { PartnerCard } from './PartnerCard';
import { usePartners } from './usePartners';
import styles from './PartnersPage.module.css';
import formStyles from '../../components/ui/Form.module.css';

const ATHLETE_ROLE = 1;

export function PartnersPage() {
  const session = useSession();
  if (!session) return <Navigate to="/login" replace />;
  // Only athletes can browse and swipe (GET /athletes, POST /swipes).
  if (getSessionRole(session) !== ATHLETE_ROLE) return <Navigate to="/" replace />;
  return <PartnersBrowser />;
}

function PartnersBrowser() {
  const partners = usePartners();
  const { current, leaving, swipe } = partners;
  const busy = Boolean(leaving) || !current;

  // Arrow keys work like the buttons: left skips, right likes.
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (partners.match || event.target instanceof HTMLInputElement) return;
      if (event.key === 'ArrowLeft') void swipe('dislike');
      if (event.key === 'ArrowRight') void swipe('like');
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  return (
    <div className={`container ${styles.page}`}>
      <h1>Find a partner</h1>

      {partners.isLoading && <p className={formStyles.help}>Loading profiles…</p>}

      {!partners.isLoading && current && (
        <>
          <PartnerCard key={current.id} profile={current} leaving={leaving} />

          <div className={styles.buttons}>
            <button
              type="button"
              className={`${formStyles.secondaryButton} ${formStyles.dangerButton} ${styles.choice}`}
              disabled={busy}
              onClick={() => void swipe('dislike')}
            >
              <Icon name="close" width="22" height="22" />
              Skip
            </button>
            <button
              type="button"
              className={`${formStyles.submit} ${styles.choice}`}
              disabled={busy}
              onClick={() => void swipe('like')}
            >
              <Icon name="heart" width="22" height="22" />
              Like
            </button>
          </div>

          <FormError message={partners.swipeError} />
        </>
      )}

      {!partners.isLoading && !current && (
        <section className={styles.empty}>
          {partners.isFetching ? (
            <p className={formStyles.help}>Loading more profiles…</p>
          ) : partners.loadError ? (
            <>
              <FormError message={partners.loadError} />
              <button type="button" className={formStyles.secondaryButton} onClick={partners.retry}>
                Try again
              </button>
            </>
          ) : (
            <>
              <span className={styles.emptyIcon}>
                <Icon name="people" width="28" height="28" />
              </span>
              <h2>No more profiles</h2>
              <p>You have seen everyone who matches your partner preferences. Check back later or widen them.</p>
              <Link className={formStyles.secondaryButton} to="/profile">
                <Icon name="edit" width="18" height="18" />
                Edit preferences
              </Link>
            </>
          )}
        </section>
      )}

      {partners.match && (
        <Modal title="It’s a match!" onClose={partners.closeMatch}>
          <div className={`${formStyles.form} ${styles.match}`}>
            <ProfileImage
              src={partners.match.images[0]?.image_url}
              alt={partners.match.first_name}
              className={styles.matchPhoto}
            />
            <p className={formStyles.confirmText}>
              You and <strong>{partners.match.first_name}</strong> liked each other.
            </p>
            <button type="button" className={formStyles.submit} onClick={partners.closeMatch}>
              Keep browsing
            </button>
            <Link className={formStyles.secondaryButton} to="/matches">View matches</Link>
          </div>
        </Modal>
      )}
    </div>
  );
}
