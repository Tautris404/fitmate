import { useEffect, useState } from 'react';
import { FormError } from '../../components/ui/FormError';
import { Stars } from '../../components/ui/Stars';
import { getMyTrainerReviews } from '../../services/trainersApi';
import type { Review } from '../../types/trainers';
import { ReviewList } from '../../components/reviews/ReviewList';
import styles from './ProfilePage.module.css';
import formStyles from '../../components/ui/Form.module.css';

/** Reviews athletes wrote about the logged-in trainer (GET /trainers/reviews/me). */
export function ProfileReviews() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    getMyTrainerReviews()
      .then(setReviews)
      .catch((error) => setErrorMessage(error instanceof Error ? error.message : 'Could not load your reviews.'));
  }, []);

  const average = reviews && reviews.length > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;

  return (
    <section className={styles.card}>
      <div className={styles.sectionHeader}>
        <h2>Reviews about you</h2>
        {reviews && reviews.length > 0 && (
          <span className={formStyles.help}>
            <Stars rating={average} size={14} /> {average.toFixed(1)} · {reviews.length}{' '}
            {reviews.length === 1 ? 'review' : 'reviews'}
          </span>
        )}
      </div>
      {errorMessage && <FormError message={errorMessage} />}
      {!errorMessage && !reviews && <p className={formStyles.help}>Loading reviews…</p>}
      {reviews && <ReviewList reviews={reviews} emptyText="No reviews yet." />}
    </section>
  );
}
