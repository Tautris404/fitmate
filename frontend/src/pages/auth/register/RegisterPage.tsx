import { ProfileFormFields } from '../../../components/profile/ProfileFormFields';
import { Link, Navigate } from 'react-router-dom';
import { FormError } from '../../../components/ui/FormError';
import { useRegister } from './useRegister';
import { AccountTypeFields } from '../../../components/account/AccountTypeFields';
import { AccountDetailsFields } from '../../../components/account/AccountDetailsFields';
import { AccountPhotos } from '../../../components/account/AccountPhotos';
import styles from '../../../components/ui/Form.module.css';

export function RegisterPage() {
  const {
    currentSession,
    accountType,
    setAccountType,
    selectedGymIds,
    setSelectedGymIds,
    photos,
    setPhotos,
    isSubmitting,
    errorMessage,
    setErrorMessage,
    registrationComplete,
    handleSubmit,
  } = useRegister();

  if (currentSession !== null) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className={`container ${styles.layout}`}>
      <section className={styles.card}>
        <h1>Create your account</h1>
        <p className={styles.subtitle}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
        {registrationComplete && (
          <p>
            {errorMessage} <Link to="/login">Log in</Link>
          </p>
        )}

        {!registrationComplete && (
          <form onSubmit={handleSubmit} noValidate>
            <fieldset className={`${styles.fieldset} ${styles.form}`} disabled={isSubmitting}>
              <AccountTypeFields accountType={accountType} onChange={setAccountType} />

              <AccountDetailsFields />

              <ProfileFormFields
                accountType={accountType}
                selectedGymIds={selectedGymIds}
                onGymsChange={setSelectedGymIds}
                onError={setErrorMessage}
              />

              <AccountPhotos photos={photos} onChange={setPhotos} onError={setErrorMessage} />

              <button className={styles.submit} type="submit">
                {isSubmitting ? 'Creating account…' : 'Create account'}
              </button>

              <FormError message={errorMessage} />
            </fieldset>
          </form>
        )}
      </section>
    </div>
  );
}
