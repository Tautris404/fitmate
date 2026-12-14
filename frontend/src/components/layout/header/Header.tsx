import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Icon } from '../../ui/Icon';
import { ADMIN_ROLE, getSessionRole, logout, useSession } from '../../../state/session';
import styles from './Header.module.css';

// Only pages that exist. Administrators also get their management pages.
const homeLink = { label: 'Home', icon: 'home', to: '/' } as const;
const trainersLink = { label: 'Trainers', icon: 'dumbbell', to: '/trainers' } as const;
const matchesLink = { label: 'Matches', icon: 'people', to: '/matches' } as const;
const athleteLinks = [
  { label: 'Partners', icon: 'heart', to: '/partners' },
  matchesLink,
  trainersLink,
] as const;
const trainerLinks = [matchesLink, trainersLink] as const;
const adminLinks = [
  { label: 'Users', icon: 'people', to: '/users' },
  { label: 'Gyms', icon: 'dumbbell', to: '/gyms' },
] as const;

/** The link of the open page gets the `active` class (a different background). */
function navClass(...classes: string[]) {
  return ({ isActive }: { isActive: boolean }) => [...classes, isActive ? styles.active : ''].join(' ');
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const session = useSession();
  const role = getSessionRole(session);
  const isAdmin = role === ADMIN_ROLE;
  const roleLinks = isAdmin ? adminLinks : role === 1 ? athleteLinks : role === 2 ? trainerLinks : [];

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link className={styles.brand} to="/" onClick={() => setMenuOpen(false)}>
          <span className={styles.mark}><Icon name="dumbbell" /></span>
          FitMate<span className={styles.dot}>.</span>
        </Link>
        <button className={styles.toggle} type="button" onClick={() => setMenuOpen(!menuOpen)}>
          <Icon name="menu" />
        </button>
        <nav className={`${styles.nav} ${menuOpen ? styles.open : ''}`} onClick={() => setMenuOpen(false)}>
          <div className={`container ${styles.panelHeader}`}>
            <Link className={styles.brand} to="/">
              <span className={styles.mark}><Icon name="dumbbell" /></span>
              FitMate<span className={styles.dot}>.</span>
            </Link>
            <button className={styles.toggle} type="button" onClick={() => setMenuOpen(false)}>
              <Icon name="close" />
            </button>
          </div>
          <div className={styles.links}>
            {[homeLink, ...roleLinks].map((link) => (
              <NavLink key={link.label} className={navClass(styles.link)} to={link.to} end>
                <span className={styles.linkIcon}><Icon name={link.icon} width="20" height="20" /></span>
                <span>{link.label}</span>
                <Icon className={styles.linkArrow} name="arrow" width="20" height="20" />
              </NavLink>
            ))}
          </div>
          <div className={styles.actions}>
            {session ? <>
              {!isAdmin && <NavLink className={navClass(styles.link, styles.profileLink)} to="/profile"><Icon name="profile" width="18" height="18" />My profile</NavLink>}
              <button className={`${styles.button} ${styles.logIn}`} type="button" onClick={() => void logout()}>
                <Icon name="logOut" width="20" height="20" />Log out
              </button>
            </> : <>
              <NavLink className={navClass(styles.button, styles.signUp)} to="/register">
                <Icon name="userPlus" width="20" height="20" />
                Sign up
              </NavLink>
              <NavLink className={navClass(styles.button, styles.logIn)} to="/login">
                <Icon name="logIn" width="20" height="20" />
                Log in
              </NavLink>
            </>}
          </div>
        </nav>
      </div>
    </header>
  );
}
