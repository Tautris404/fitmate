import { Link } from 'react-router-dom';
import { Icon } from '../../components/ui/Icon';
import { ADMIN_ROLE, getSessionRole, useSession } from '../../state/session';
import styles from './HomePage.module.css';
import formStyles from '../../components/ui/Form.module.css';

const highlights = [
  { icon: 'dumbbell', title: 'Same gym', text: 'See people who train where you do.' },
  { icon: 'clock', title: 'Same schedule', text: 'Match by the days and hours you work out.' },
  { icon: 'people', title: 'Same goals', text: 'Filter by age, experience and gender.' },
] as const;

const steps = [
  { icon: 'profile', title: 'Create your profile', text: 'Add your gym, workout times and a few photos.' },
  { icon: 'search', title: 'Find a partner', text: 'Like profiles that fit you. A mutual like is a match.' },
  { icon: 'dumbbell', title: 'Train together', text: 'Agree on a time and meet at the gym.' },
] as const;

export function HomePage() {
  const session = useSession();
  const role = getSessionRole(session);

  return (
    <div className={`container ${styles.page}`}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1>Train together. Achieve more.</h1>
          <p>Find a workout partner or a personal trainer at your gym.</p>
          <div className={styles.cta}>
            {!session && (
              <>
                <Link className={formStyles.submit} to="/register">
                  <Icon name="userPlus" width="20" height="20" />
                  Create account
                </Link>
                <Link className={formStyles.secondaryButton} to="/login">
                  Log in
                </Link>
              </>
            )}
            {session && role === ADMIN_ROLE && (
              <>
                <Link className={formStyles.submit} to="/users">
                  <Icon name="people" width="20" height="20" />
                  Manage users
                </Link>
                <Link className={formStyles.secondaryButton} to="/gyms">
                  Manage gyms
                </Link>
              </>
            )}
            {session && role === 1 && (
              <>
                <Link className={formStyles.submit} to="/partners">
                  <Icon name="heart" width="20" height="20" />
                  Find a partner
                </Link>
                <Link className={formStyles.secondaryButton} to="/profile">
                  My profile
                </Link>
              </>
            )}
            {session && role === 2 && (
              <Link className={formStyles.submit} to="/profile">
                <Icon name="profile" width="20" height="20" />
                Go to my profile
              </Link>
            )}
          </div>
        </div>

        <ul className={styles.highlights}>
          {highlights.map((item) => (
            <li key={item.title}>
              <span className={styles.icon}>
                <Icon name={item.icon} width="22" height="22" />
              </span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.steps}>
        <h2>How FitMate works</h2>
        <ol>
          {steps.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.icon}>
                <Icon name={step.icon} width="22" height="22" />
              </span>
              <strong>
                {index + 1}. {step.title}
              </strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
