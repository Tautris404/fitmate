import type { UserImage } from '../../types/profile';
import { ProfileImage } from '../../components/profile/ProfileImage';
import { Icon } from '../../components/ui/Icon';
import styles from './ProfilePage.module.css';
import formStyles from '../../components/ui/Form.module.css';

export function ProfilePhotos({ images, onEdit }: { images: UserImage[]; onEdit: () => void }) {
  return (
    <section className={styles.card}>
      <div className={styles.sectionHeader}>
        <h2>Profile photos</h2>
        <button type="button" className={formStyles.secondaryButton} onClick={onEdit}>
          <Icon name="edit" width="18" height="18" />
          Edit photos
        </button>
      </div>
      <div className={styles.photoGrid}>
        {images.map((image, index) => (
          <ProfileImage
            key={image.id}
            src={image.image_url}
            alt={`Profile photo ${index + 1}`}
            className={styles.photo}
          />
        ))}
      </div>
    </section>
  );
}
