import { useEffect, useState } from 'react';

export function usePhotoPreviews(photos: (File | null)[]) {
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    const urls = photos.map((photo) => {
      if (photo === null) {
        return '';
      }

      return URL.createObjectURL(photo);
    });

    setPreviews(urls);

    return () => {
      for (const url of urls) {
        if (url !== '') {
          URL.revokeObjectURL(url);
        }
      }
    };
  }, [photos]);

  return previews;
}
