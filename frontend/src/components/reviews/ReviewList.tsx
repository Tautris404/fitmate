import { Icon } from '../ui/Icon';
import { Stars } from '../ui/Stars';
import type { Review } from '../../types/trainers';
import styles from './Reviews.module.css';
import formStyles from '../ui/Form.module.css';

type Props = {
  reviews: Review[];
  emptyText: string;
  /** Shown only on the viewer's own reviews (is_mine). */
  onEdit?: (review: Review) => void;
  onDelete?: (review: Review) => void;
};

export function ReviewList({ reviews, emptyText, onEdit, onDelete }: Props) {
  if (reviews.length === 0) return <p className={formStyles.help}>{emptyText}</p>;

  return (
    <ul className={styles.reviews}>
      {reviews.map((review) => (
        <li key={review.id} className={review.is_mine ? styles.ownReview : ''}>
          <div className={styles.reviewHeader}>
            <strong>{review.author_name}</strong>
            {review.is_mine && <span className={styles.youBadge}>Your review</span>}
            <Stars rating={review.rating} size={14} />
          </div>
          {review.comment && <p>{review.comment}</p>}
          {review.is_mine && (onEdit || onDelete) && (
            <div className={styles.reviewActions}>
              {onEdit && (
                <button type="button" className={formStyles.secondaryButton} onClick={() => onEdit(review)}>
                  <Icon name="edit" width="16" height="16" />
                  Edit
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  className={`${formStyles.secondaryButton} ${formStyles.dangerButton}`}
                  onClick={() => onDelete(review)}
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
