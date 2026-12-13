import styles from '../ui/Form.module.css';


export function AccountDetailsFields() {
  return (
    <section className={styles.section}>
      <h2>Account details</h2>

      <div className={styles.grid}>
        <label className={`${styles.field} ${styles.full}`}>
          <span className={styles.required}>Email</span>
          <input
            type="email"
            name="email"
            required
            maxLength={100}
            autoComplete="email"
          />
        </label>

        <label className={styles.field}>
          <span className={styles.required}>Password</span>
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </label>

        <label className={styles.field}>
          <span className={styles.required}>Confirm password</span>
          <input
            type="password"
            name="confirm_password"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </label>
      </div>
    </section>
  );
}
