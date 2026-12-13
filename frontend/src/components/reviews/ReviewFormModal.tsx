import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from '../ui/Modal';
import { FormError } from '../ui/FormError';
import { StarPicker } from '../ui/Stars';
import { createReview, getReview, updateReview } from '../../services/trainersApi';
import type { Trainer } from '../../types/trainers';
import styles from '../ui/Form.module.css';

type Props = {
  trainer: Pick<Trainer, 'id' | 'first_name'>;
  /** Edit this review (loaded with GET /reviews/{id}); without it a new review is written. */
  reviewId?: number;
  onSaved: () => void;
  onClose: () => void;
};

export function ReviewFormModal({ trainer, reviewId, onSaved, onClose }: Props) {
  const isEditing = reviewId !== undefined;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (reviewId === undefined) return;
    let active = true;
    getReview(reviewId)
      .then((review) => {
        if (!active) return;
        setRating(review.rating);
        setComment(review.comment);
      })
      .catch((error) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : 'Could not load the review. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reviewId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    if (rating < 1) {
      setErrorMessage('Choose a rating from 1 to 5 stars.');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    try {
      const review = { rating, comment: comment.trim() };
      if (reviewId !== undefined) await updateReview(reviewId, review);
      else await createReview(trainer.id, review);
      onSaved();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save the review. Please try again.');
      setIsSaving(false);
    }
  }

  return (
    <Modal title={isEditing ? 'Edit your review' : `Write a review for ${trainer.first_name}`} onClose={onClose} busy={isSaving}>
      {isLoading ? (
        <p className={styles.help}>Loading review…</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <fieldset className={`${styles.fieldset} ${styles.form}`} disabled={isSaving}>
            <section className={styles.section}>
              <h2 className={styles.required}>Rating</h2>
              <StarPicker value={rating} onChange={setRating} disabled={isSaving} />
            </section>

            <label className={styles.field}>
              <span>Comment (optional)</span>
              <textarea
                name="comment"
                maxLength={1000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder={`What was it like to train with ${trainer.first_name}?`}
              />
            </label>

            <div className={styles.actions}>
              <button type="button" className={styles.secondaryButton} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className={styles.submit}>
                {isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Post your review'}
              </button>
            </div>

            <FormError message={errorMessage} />
          </fieldset>
        </form>
      )}
    </Modal>
  );
}
