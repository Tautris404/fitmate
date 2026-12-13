import type { ChangeEvent } from 'react';
import { Icon } from './Icon';
import styles from './Form.module.css';

type Props = {
  title: string;
  preview?: string;
  disabled?: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove?: () => void;
};

export function PhotoUploadTile({ title, preview, disabled, onChange, onRemove }: Props) {
  return (
    <div className={styles.photoTile}>
      <label className={styles.photoSlot} title={title}>
        {preview ? <img src={preview} alt={title} /> : <span className={styles.plus}>+</span>}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          title={title}
          disabled={disabled}
          onChange={onChange}
        />
      </label>
      {onRemove && (
        <button
          type="button"
          className={styles.photoRemove}
          aria-label="Remove photo"
          disabled={disabled}
          onClick={onRemove}
        >
          <Icon name="close" width="14" height="14" strokeWidth="2" />
        </button>
      )}
    </div>
  );
}
