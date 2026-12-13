import { useEffect, useState } from 'react';
import { imageUrl } from '../../services/apiClient';
import { Icon } from '../ui/Icon';
import styles from './ProfileImage.module.css';

export function ProfileImage({
  src,
  alt,
  className = '',
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (!src || failed)
    return (
      <div className={`${styles.imageFallback} ${className}`}>
        <Icon name="profile" width="40" height="40" />
      </div>
    );
  return (
    <img className={className} src={imageUrl(src)} alt={alt} onError={() => setFailed(true)} />
  );
}
