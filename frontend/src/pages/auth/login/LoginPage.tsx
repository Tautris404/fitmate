import { Link } from 'react-router-dom';
import { Icon } from '../../../components/ui/Icon';
import { FormError } from '../../../components/ui/FormError';
import { useLogin } from './useLogin';
import styles from '../../../components/ui/Form.module.css';

export function LoginPage() {
  const { currentSession, isSubmitting, errorMessage, handleSubmit } = useLogin();

  if (currentSession !== null) {
    return (
      <div className={`container ${styles.layout} ${styles.centered}`}>
        <section className={styles.card}>
          <h1>You’re already logged in</h1>
          <p className={styles.subtitle}>Your FitMate account is ready.</p>
          <Link to="/">Back to home</Link>
        </section>
      </div>
    );
  }

  return (
    <div className={`container ${styles.layout} ${styles.centered}`}>
      <section className={styles.card}>
        <h1>Log in to your account</h1>
        <p className={styles.subtitle}>
          New to FitMate? <Link to="/register">Create an account</Link>
        </p>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <fieldset className={styles.fieldset} disabled={isSubmitting}>
            <div className={styles.grid}>
              <label className={`${styles.field} ${styles.full}`}>
                <span>Email</span>
                <input
                  type="email"
                  name="email"
                  required
                  maxLength={100}
                  autoComplete="email"
                />
              </label>

              <label className={`${styles.field} ${styles.full}`}>
                <span>Password</span>
                <input
                  type="password"
                  name="password"
                  required
                  autoComplete="current-password"
                />
              </label>
            </div>
          </fieldset>

          <button className={styles.submit} type="submit" disabled={isSubmitting}>
            <Icon name="logIn" width="20" height="20" />
            {isSubmitting ? 'Logging in…' : 'Log in'}
          </button>

          <FormError message={errorMessage} />
        </form>
      </section>
    </div>
  );
}
