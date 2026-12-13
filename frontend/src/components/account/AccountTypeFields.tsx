import styles from '../ui/Form.module.css';

type Props = {
  accountType: 1 | 2;
  onChange: (accountType: 1 | 2) => void;
  title?: string;
};

export function AccountTypeFields(props: Props) {
  const { accountType, onChange, title = 'I’m joining as' } = props;

  return (
    <section className={styles.section}>
      <h2 className={styles.required}>{title}</h2>

      <div className={styles.roleOptions}>
        <label
          className={`${styles.roleOption} ${accountType === 1 ? styles.selected : ''}`}
        >
          <input
            type="radio"
            name="role"
            value="1"
            required
            checked={accountType === 1}
            onChange={() => onChange(1)}
          />
          Athlete
        </label>

        <label
          className={`${styles.roleOption} ${accountType === 2 ? styles.selected : ''}`}
        >
          <input
            type="radio"
            name="role"
            value="2"
            checked={accountType === 2}
            onChange={() => onChange(2)}
          />
          Personal trainer
        </label>
      </div>
    </section>
  );
}
