import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import formStyles from './Form.module.css';
import styles from './Pagination.module.css';

type Props = {
  page: number;
  totalPages: number;
  disabled?: boolean;
  onChange: (page: number) => void;
};

/** Previous/next arrows around a small page number field; type a page and press Enter to jump. */
export function Pagination({ page, totalPages, disabled, onChange }: Props) {
  const lastPage = Math.max(totalPages, 1);
  const [draft, setDraft] = useState(String(page));

  useEffect(() => setDraft(String(page)), [page]);

  function goTo(value: string) {
    const target = Math.min(Math.max(Math.trunc(Number(value)), 1), lastPage);
    if (!value.trim() || !Number.isFinite(target)) {
      setDraft(String(page));
      return;
    }
    setDraft(String(target));
    if (target !== page) onChange(target);
  }

  return (
    <div className={styles.pagination}>
      <button
        type="button"
        className={`${formStyles.secondaryButton} ${formStyles.iconButton}`}
        aria-label="Previous page"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <Icon name="chevronLeft" width="18" height="18" />
      </button>

      <input
        className={styles.pageField}
        type="number"
        inputMode="numeric"
        min={1}
        max={lastPage}
        aria-label="Page number"
        value={draft}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => goTo(draft)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            goTo(draft);
          }
          if (event.key === 'Escape') setDraft(String(page));
        }}
      />

      <button
        type="button"
        className={`${formStyles.secondaryButton} ${formStyles.iconButton}`}
        aria-label="Next page"
        disabled={disabled || page >= lastPage}
        onClick={() => onChange(page + 1)}
      >
        <Icon name="chevronRight" width="18" height="18" />
      </button>
    </div>
  );
}
