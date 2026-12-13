import type { RegisterRequest } from '../types/auth';

export function registrationBody(data: RegisterRequest, images: File[]) {
  const body = new FormData();
  body.append('data', JSON.stringify(data));
  images.forEach((image) => body.append('images', image));
  return body;
}

export function imageBody(image: File) {
  const body = new FormData();
  body.append('images', image);
  return body;
}
