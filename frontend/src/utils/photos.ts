export const MAX_PROFILE_IMAGES = 6;

export function getPhotoError(file: File) {
  const validType = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
  if (!validType || file.size > 10 * 1024 * 1024) {
    return 'Choose a JPG, PNG or WebP photo up to 10 MB.';
  }
  return '';
}
