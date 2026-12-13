import { useState, type ReactNode } from 'react';
import { Icon } from '../ui/Icon';
import { ProfileImage } from './ProfileImage';
import type { UserImage } from '../../types/profile';
import styles from './PhotoCard.module.css';

type Props = {
  images: UserImage[];
  /** Name shown on the card, e.g. "Ieva, 27". */
  title: string;
  /** One short line under the title (stats, rating…). */
  details?: ReactNode;
  bio?: string;
  /** Small pills: gyms, workout times, specializations. At most two rows are shown. */
  tags?: string[];
  className?: string;
  onOpen?: () => void;
};

/** A 3:4 photo card with arrows between photos and the details over the bottom of the photo. */
export function PhotoCard({ images, title, details, bio, tags = [], className = '', onOpen }: Props) {
  const [photoIndex, setPhotoIndex] = useState(0);

  return (
    <article
      className={`${styles.card} ${onOpen ? styles.clickable : ''} ${className}`}
      aria-label={title}
      onClick={onOpen ? (event) => {
        if (!(event.target as Element).closest('button, a')) onOpen();
      } : undefined}
    >
      <ProfileImage
        src={images[photoIndex]?.image_url}
        alt={`${title}, photo ${photoIndex + 1}`}
        className={styles.photo}
      />

      {images.length > 1 && (
        <>
          <div className={styles.dots}>
            {images.map((image, index) => (
              <span key={image.id} className={index === photoIndex ? styles.activeDot : ''} />
            ))}
          </div>
          <button
            type="button"
            className={`${styles.photoNav} ${styles.photoPrev}`}
            aria-label="Previous photo"
            disabled={photoIndex === 0}
            onClick={() => setPhotoIndex(photoIndex - 1)}
          >
            <Icon name="chevronLeft" width="18" height="18" />
          </button>
          <button
            type="button"
            className={`${styles.photoNav} ${styles.photoNext}`}
            aria-label="Next photo"
            disabled={photoIndex === images.length - 1}
            onClick={() => setPhotoIndex(photoIndex + 1)}
          >
            <Icon name="chevronRight" width="18" height="18" />
          </button>
        </>
      )}

      <div className={styles.info}>
        <h2>
          {onOpen ? (
            <button type="button" className={styles.profileButton} onClick={onOpen}>
              {title}
            </button>
          ) : title}
        </h2>
        {details && <div className={styles.details}>{details}</div>}
        {bio && <p className={styles.bio}>{bio}</p>}
        {tags.length > 0 && (
          <div className={styles.tags}>
            {tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
