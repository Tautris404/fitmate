import { Link } from 'react-router-dom';
import { Icon } from '../../ui/Icon';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div>
          <Link to="/" className={styles.brand}><Icon name="dumbbell" /> FitMate.</Link>
          <p>Your goals. Your fitness community.</p>
        </div>
        <small>© {new Date().getFullYear()} FitMate</small>
      </div>
    </footer>
  );
}
