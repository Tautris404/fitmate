import { PhotoCard } from '../../components/profile/PhotoCard';
import { Icon } from '../../components/ui/Icon';
import { Stars } from '../../components/ui/Stars';
import type { Trainer } from '../../types/trainers';
import styles from './TrainersPage.module.css';
import formStyles from '../../components/ui/Form.module.css';

type Props = {
  trainer: Trainer;
  canReview: boolean;
  isLiking: boolean;
  onOpen: () => void;
  onReviews: () => void;
  onWriteReview: () => void;
  onLike: () => void;
};

export function TrainerCard({ trainer, canReview, isLiking, onOpen, onReviews, onWriteReview, onLike }: Props) {
  return (
    <li className={styles.item}>
      <PhotoCard
        images={trainer.images}
        title={trainer.first_name}
        onOpen={onOpen}
        details={
          <>
            <button type="button" className={styles.rating} onClick={onReviews}>
              <Stars rating={trainer.average_rating} size={14} />
              {trainer.review_count > 0
                ? `${trainer.average_rating.toFixed(1)} · ${trainer.review_count} ${trainer.review_count === 1 ? 'review' : 'reviews'}`
                : 'No reviews yet'}
            </button>
          </>
        }
        bio={trainer.bio}
        tags={trainer.specializations.map((specialization) => specialization.name)}
      />

      {canReview && (
        <div className={styles.buttons}>
          <button type="button" className={formStyles.secondaryButton} onClick={onWriteReview}>
            <Icon name="edit" width="18" height="18" />
            {trainer.my_review_id ? 'Edit your review' : 'Write a review'}
          </button>
          <button
            type="button"
            className={`${trainer.liked ? formStyles.secondaryButton : formStyles.submit} ${trainer.liked ? styles.liked : ''}`}
            disabled={trainer.liked || isLiking}
            aria-pressed={trainer.liked}
            onClick={onLike}
          >
            <Icon name="heart" width="18" height="18" fill={trainer.liked ? 'currentColor' : 'none'} />
            {trainer.liked ? 'Liked' : 'Like'}
          </button>
        </div>
      )}
    </li>
  );
}
