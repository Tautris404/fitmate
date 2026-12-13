import type { RegisterRequest } from '../types/auth';
import { getProfileFormData } from './profileForm';
import { getFormError } from './forms';

export function getRegistrationError(form: HTMLFormElement, photos: File[]) {
  const fieldError = getFormError(form);
  if (fieldError) return fieldError;

  const formData = new FormData(form);
  if (formData.get('password') !== formData.get('confirm_password'))
    return 'Passwords do not match.';
  if (photos.length === 0) return 'Add at least one profile photo.';
  return '';
}

export function getRegistrationData(
  formData: FormData,
  accountType: 1 | 2,
  selectedGymIds: number[],
): RegisterRequest {
  return {
    ...getProfileFormData(formData, accountType, selectedGymIds),
    email: String(formData.get('email') || '').trim(),
    password: String(formData.get('password') || ''),
    role: accountType,
  };
}
