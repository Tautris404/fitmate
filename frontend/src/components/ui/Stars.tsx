import { Icon } from './Icon';
import styles from './Stars.module.css';

/** Read-only rating: filled stars up to the rounded rating. */
export function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  const filled = Math.round(rating);
  return (
    <span className={styles.stars}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Icon
          key={value}
          name="star"
          width={size}
          height={size}
          className={value <= filled ? styles.filled : styles.empty}
          fill={value <= filled ? 'currentColor' : 'none'}
        />
      ))}
    </span>
  );
}

type PickerProps = { value: number; onChange: (value: number) => void; disabled?: boolean };

/** Rating input: five star buttons, the chosen one and those before it are filled. */
export function StarPicker({ value, onChange, disabled }: PickerProps) {
  return (
    <div className={styles.picker}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={star <= value ? styles.filled : styles.empty}
          disabled={disabled}
          onClick={() => onChange(star)}
        >
          <Icon name="star" width="30" height="30" fill={star <= value ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  );
}
