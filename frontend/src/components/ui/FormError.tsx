import { useEffect, useRef } from 'react';
import styles from './Form.module.css';

export function FormError({ message }: { message: string }) {
  const element = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (message) element.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [message]);

  if (!message) return null;
  return (
    <p key={message} ref={element} className={styles.error} role="alert">
      {message}
    </p>
  );
}
