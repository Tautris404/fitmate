import { useCallback, useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { FormError } from '../ui/FormError';
import { Stars } from '../ui/Stars';
import { deleteReview, getTrainerReviews } from '../../services/trainersApi';
import type { Review, Trainer } from '../../types/trainers';
import { ReviewFormModal } from './ReviewFormModal';
import { ReviewList } from './ReviewList';
import styles from './Reviews.module.css';
import formStyles from '../ui/Form.module.css';

type Props = {
  trainer: Trainer;
  /** Athletes can write, edit and delete their own reviews; trainers only read. */
  canReview: boolean;
  /** Called after a review was added, changed or deleted, so the card's rating can refresh. */
  onChanged: () => void;
  onClose: () => void;
};

export function ReviewsModal({ trainer, canReview, onChanged, onClose }: Props) {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [editing, setEditing] = useState<Review | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const load = useCallback(() => {
    setErrorMessage('');
    getTrainerReviews(trainer.id)
      .then(setReviews)
      .catch((error) => setErrorMessage(error instanceof Error ? error.message : 'Could not load reviews. Please try again.'));
  }, [trainer.id]);

  useEffect(load, [load]);

  const hasOwnReview = reviews?.some((review) => review.is_mine) ?? false;
  const average = reviews && reviews.length > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;

  function changed() {
    load();
    onChanged();
  }

  async function confirmDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteReview(deleting.id);
      setDeleting(null);
      changed();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete the review. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Modal title={`Reviews · ${trainer.first_name}`} onClose={onClose}>
      <div className={formStyles.form}>
        <div className={styles.reviewSummary}>
          <Stars rating={average} size={20} />
          <span>
            {reviews ? `${average.toFixed(1)} · ${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}` : '…'}
          </span>
          {canReview && reviews && !hasOwnReview && (
            <button type="button" className={formStyles.submit} onClick={() => setEditing('new')}>
              Write a review
            </button>
          )}
        </div>

        {errorMessage && <FormError message={errorMessage} />}
        {!errorMessage && !reviews && <p className={formStyles.help}>Loading reviews…</p>}
        {reviews && (
          <ReviewList
            reviews={reviews}
            emptyText="No reviews yet."
            onEdit={canReview ? (review) => setEditing(review) : undefined}
            onDelete={canReview ? (review) => setDeleting(review) : undefined}
          />
        )}
      </div>

      {editing && (
        <ReviewFormModal
          trainer={trainer}
          reviewId={editing === 'new' ? undefined : editing.id}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            changed();
          }}
        />
      )}

      {deleting && (
        <Modal title="Delete review" onClose={() => setDeleting(null)} busy={isDeleting}>
          <div className={formStyles.form}>
            <p className={formStyles.confirmText}>
              Delete your review of <strong>{trainer.first_name}</strong>? This cannot be undone.
            </p>
            <div className={formStyles.actions}>
              <button
                type="button"
                className={formStyles.secondaryButton}
                disabled={isDeleting}
                onClick={() => setDeleting(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`${formStyles.secondaryButton} ${formStyles.dangerButton}`}
                disabled={isDeleting}
                onClick={() => void confirmDelete()}
              >
                {isDeleting ? 'Deleting…' : 'Delete review'}
              </button>
            </div>
            <FormError message={deleteError} />
          </div>
        </Modal>
      )}
    </Modal>
  );
}
