import { Link, Navigate } from 'react-router-dom';
import { PhotoCard } from '../../components/profile/PhotoCard';
import { FormError } from '../../components/ui/FormError';
import { Icon } from '../../components/ui/Icon';
import { getSessionRole, useSession } from '../../state/session';
import { useMatches } from './useMatches';
import styles from './MatchesPage.module.css';
import formStyles from '../../components/ui/Form.module.css';

export function MatchesPage() {
  const session = useSession();
  if (!session) return <Navigate to="/login" replace />;
  const role = getSessionRole(session);
  if (role !== 1 && role !== 2) return <Navigate to="/" replace />;
  return <MatchesList isTrainer={role === 2} />;
}

function MatchesList({ isTrainer }: { isTrainer: boolean }) {
  const { matches, isLoading, errorMessage, retry } = useMatches();

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.heading}>
        <h1>Your matches</h1>
      </div>
      {isLoading && <p className={formStyles.help}>Loading matches…</p>}
      {!isLoading && errorMessage && (
        <div className={styles.state}>
          <FormError message={errorMessage} />
          <button type="button" className={formStyles.secondaryButton} onClick={retry}>Try again</button>
        </div>
      )}
      {!isLoading && !errorMessage && matches.length === 0 && (
        <section className={`${formStyles.card} ${styles.empty}`}>
          <Icon name="heart" width="32" height="32" />
          <h2>No connections yet</h2>
          <p>{isTrainer ? 'Athletes who like your trainer profile will appear here.' : 'Your mutual likes and trainer connections will appear here.'}</p>
          {!isTrainer && <Link className={formStyles.submit} to="/partners">Find a partner</Link>}
        </section>
      )}
      {!isLoading && !errorMessage && matches.length > 0 && (
        <ul className={styles.grid}>
          {matches.map((match) => (
            <li key={match.id}>
              <PhotoCard
                images={match.partner.images}
                title={match.partner.age === null ? match.partner.first_name : `${match.partner.first_name}, ${match.partner.age}`}
                bio={match.partner.bio}
                details={`${match.type === 'match' ? 'Workout match' : 'Trainer connection'} · ${new Date(match.created_at).toLocaleDateString('en-GB')}`}
                tags={[match.partner.role === 'trainer' ? 'Personal trainer' : 'Athlete']}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
