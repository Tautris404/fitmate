import { TrainerCard } from './TrainerCard';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Dropdown } from '../../components/ui/Dropdown';
import { FormError } from '../../components/ui/FormError';
import { Pagination } from '../../components/ui/Pagination';
import { getSessionRole, useSession } from '../../state/session';
import type { Trainer } from '../../types/trainers';
import { ReviewFormModal } from '../../components/reviews/ReviewFormModal';
import { ReviewsModal } from '../../components/reviews/ReviewsModal';
import { TrainerProfileModal } from './TrainerProfileModal';
import { useTrainers } from './useTrainers';
import styles from './TrainersPage.module.css';
import formStyles from '../../components/ui/Form.module.css';

const ATHLETE_ROLE = 1;
const TRAINER_ROLE = 2;

export function TrainersPage() {
  const session = useSession();
  const role = getSessionRole(session);
  if (!session) return <Navigate to="/login" replace />;
  // GET /gyms/{id}/trainers is for athletes and trainers; administrators manage gyms elsewhere.
  if (role !== ATHLETE_ROLE && role !== TRAINER_ROLE) return <Navigate to="/" replace />;
  return <TrainersBrowser canReview={role === ATHLETE_ROLE} />;
}

function TrainersBrowser({ canReview }: { canReview: boolean }) {
  const trainers = useTrainers();
  const [reviewsOf, setReviewsOf] = useState<Trainer | null>(null);
  const [viewing, setViewing] = useState<Trainer | null>(null);
  // One review per trainer: my_review_id from the list says whether to write a new one or edit it.
  const [writing, setWriting] = useState<Trainer | null>(null);
  const data = trainers.data;

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.heading}>
        <h1>Find a trainer</h1>
        {trainers.gyms.length > 0 && trainers.gymId !== null && (
          <div className={styles.gymSelect}>
            <Dropdown
              id="trainer-gym"
              value={String(trainers.gymId)}
              onChange={(value) => trainers.selectGym(Number(value))}
              options={trainers.gyms.map((gym) => ({ value: String(gym.id), label: `${gym.name} · ${gym.address}` }))}
            />
          </div>
        )}
      </div>

      <FormError message={trainers.likeError} />

      {trainers.errorMessage && (
        <div className={styles.state}>
          <FormError message={trainers.errorMessage} />
          <button type="button" className={formStyles.secondaryButton} onClick={trainers.reload}>
            Try again
          </button>
        </div>
      )}

      {!trainers.errorMessage && !data && trainers.isLoading && <p className={formStyles.help}>Loading trainers…</p>}

      {!trainers.errorMessage && data && data.trainers.length === 0 && (
        <p className={formStyles.help}>No trainers at this gym yet. Try another gym.</p>
      )}

      {!trainers.errorMessage && data && data.trainers.length > 0 && (
        <>
          <ul className={`${styles.grid} ${trainers.isLoading ? styles.loading : ''}`}>
            {data.trainers.map((trainer) => (
              <TrainerCard
                key={trainer.id}
                trainer={trainer}
                canReview={canReview}
                isLiking={trainers.liking !== null}
                onOpen={() => setViewing(trainer)}
                onReviews={() => setReviewsOf(trainer)}
                onWriteReview={() => setWriting(trainer)}
                onLike={() => void trainers.like(trainer.id)}
              />
            ))}
          </ul>

          {data.total_pages > 1 && (
            <div className={styles.pagination}>
              <span className={styles.muted}>
                {data.total} trainers · {data.total_pages} pages
              </span>
              <Pagination
                page={data.page}
                totalPages={data.total_pages}
                disabled={trainers.isLoading}
                onChange={trainers.setPage}
              />
            </div>
          )}
        </>
      )}

      {viewing && (
        <TrainerProfileModal
          trainer={viewing}
          onClose={() => setViewing(null)}
          onReviews={() => {
            setReviewsOf(viewing);
            setViewing(null);
          }}
        />
      )}

      {reviewsOf && (
        <ReviewsModal
          trainer={reviewsOf}
          canReview={canReview}
          onChanged={trainers.reload}
          onClose={() => setReviewsOf(null)}
        />
      )}

      {writing && (
        <ReviewFormModal
          trainer={writing}
          reviewId={writing.my_review_id ?? undefined}
          onClose={() => setWriting(null)}
          onSaved={() => {
            setWriting(null);
            trainers.reload();
          }}
        />
      )}
    </div>
  );
}
