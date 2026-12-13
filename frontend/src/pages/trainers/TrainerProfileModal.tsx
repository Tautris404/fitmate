import { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Icon } from '../../components/ui/Icon';
import { Stars } from '../../components/ui/Stars';
import { ProfileImage } from '../../components/profile/ProfileImage';
import { formatWorkoutTime } from '../../utils/workoutTimes';
import type { Trainer } from '../../types/trainers';
import styles from './TrainerProfileModal.module.css';
import formStyles from '../../components/ui/Form.module.css';

type Props = {
  trainer: Trainer;
  onClose: () => void;
  onReviews: () => void;
};

export function TrainerProfileModal({ trainer, onClose, onReviews }: Props) {
  const [photoIndex, setPhotoIndex] = useState(0);

  return (
    <Modal title={trainer.first_name} onClose={onClose}>
      <div className={styles.profile}>
        <div className={styles.photos}>
          <ProfileImage
            className={styles.photo}
            src={trainer.images[photoIndex]?.image_url}
            alt={`${trainer.first_name}, photo ${photoIndex + 1}`}
          />
          {trainer.images.length > 1 && (
            <>
              <button
                type="button"
                className={`${styles.photoNav} ${styles.previous}`}
                aria-label="Previous photo"
                disabled={photoIndex === 0}
                onClick={() => setPhotoIndex(photoIndex - 1)}
              >
                <Icon name="chevronLeft" width="20" height="20" />
              </button>
              <button
                type="button"
                className={`${styles.photoNav} ${styles.next}`}
                aria-label="Next photo"
                disabled={photoIndex === trainer.images.length - 1}
                onClick={() => setPhotoIndex(photoIndex + 1)}
              >
                <Icon name="chevronRight" width="20" height="20" />
              </button>
              <span className={styles.photoCount}>{photoIndex + 1} / {trainer.images.length}</span>
            </>
          )}
        </div>

        <div className={styles.summary}>
          <span className={styles.badge}>Personal trainer</span>
          <button type="button" className={formStyles.secondaryButton} onClick={onReviews}>
            <Stars rating={trainer.average_rating} size={16} />
            {trainer.review_count > 0
              ? `${trainer.average_rating.toFixed(1)} · ${trainer.review_count} ${trainer.review_count === 1 ? 'review' : 'reviews'}`
              : 'No reviews yet'}
          </button>
        </div>

        <section className={styles.section}>
          <h3>About</h3>
          <p>{trainer.bio || 'No description provided.'}</p>
        </section>

        <section className={styles.section}>
          <h3>Coaching experience</h3>
          <p>{trainer.work_experience_years} {trainer.work_experience_years === 1 ? 'year' : 'years'}</p>
        </section>

        <section className={styles.section}>
          <h3>Specializations</h3>
          {trainer.specializations.length > 0 ? (
            <ul className={styles.tags}>
              {trainer.specializations.map((item) => <li key={item.id}>{item.name}</li>)}
            </ul>
          ) : <p>No specializations selected.</p>}
        </section>

        <section className={styles.section}>
          <h3>Gyms</h3>
          {trainer.gyms.length > 0 ? (
            <ul className={styles.list}>
              {trainer.gyms.map((gym) => (
                <li key={gym.id}>
                  <strong>{gym.name}</strong>
                  <span>{gym.city} · {gym.address}</span>
                </li>
              ))}
            </ul>
          ) : <p>No gyms selected.</p>}
        </section>

        <section className={styles.section}>
          <h3>Preferred workout times</h3>
          {trainer.preferred_workout_times.length > 0 ? (
            <ul className={styles.list}>
              {trainer.preferred_workout_times.map((time, index) => (
                <li key={index}>{formatWorkoutTime(time)}</li>
              ))}
            </ul>
          ) : <p>No preferred workout times selected.</p>}
        </section>
      </div>
    </Modal>
  );
}
