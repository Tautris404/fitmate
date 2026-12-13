import { MAX_PROFILE_IMAGES } from './photos';

const photoRules = 'Choose a JPG, PNG or WebP photo up to 10 MB.';

/** Backend messages (lowercase API text) mapped to sentences shown to users. */
const apiMessages: Record<string, string> = {
  'email already exists': 'An account with this email already exists.',
  'email is required': 'Email is required.',
  'email is invalid': 'Enter a valid email address.',
  'email is too long': 'Email is too long.',
  'invalid email or password': 'Incorrect email or password.',
  'password must not exceed 72 bytes': 'Password is too long.',
  'first name is too long': 'First name is too long.',
  'gender is required': 'Gender is required.',
  'invalid gender': 'Choose a valid gender.',
  'bio is too long': 'About you is too long.',
  'education is required': 'Education & qualifications is required.',
  'education field is too long': 'Education & qualifications is too long.',
  'athlete date of birth is invalid': 'Enter a valid date of birth.',
  'height is invalid': 'Enter a valid height.',
  'weight is invalid': 'Enter a valid weight.',
  'experience years are invalid': 'Enter valid training experience.',
  'invalid gym ids': 'One of the selected gyms is no longer available. Refresh the page and try again.',
  'weekday is invalid': 'Choose a valid workout day.',
  'start time is invalid': 'Enter a valid workout start time.',
  'end time is invalid': 'Enter a valid workout end time.',
  'end time must be after start time': 'Workout end time must be after the start time.',
  'workout times overlap': 'Workout times on the same day cannot overlap.',
  'invalid preferred age range': 'Minimum partner age cannot be greater than maximum age.',
  'invalid preferred experience range':
    'Minimum partner experience cannot be greater than maximum experience.',
  'image is too large': `One of the photos is too large. ${photoRules}`,
  'invalid image': `One of the photos could not be read. ${photoRules}`,
  'unsupported image format': `One of the photos has an unsupported format. ${photoRules}`,
  'invalid image dimensions': 'One of the photos has invalid dimensions. Choose a different photo.',
  'image dimensions are too large': 'One of the photos has too high a resolution. Choose a smaller photo.',
  'failed to compress image below 1 MB': 'One of the photos could not be processed. Choose a different photo.',
  'profile must have at least one image': 'Keep at least one profile photo.',
  'request is too large': 'The upload is too large. Choose fewer or smaller photos.',
  unauthorized: 'Your session has expired. Please log in again.',
  'gym already exists': 'A gym with this name and address already exists in this city.',
  'gym name field is too long': 'Gym name is too long.',
  'gym address field is too long': 'Address is too long.',
  'gym city field is too long': 'City is too long.',
  'gym not found': 'This gym no longer exists. Refresh the list.',
  'athlete not found': 'This profile is no longer available.',
  'invalid athlete seed': 'The list of profiles expired. Refresh the page.',
  'trainer already liked': 'You already liked this trainer.',
  'trainer not found': 'This trainer is no longer available.',
  'review already exists for this trainer': 'You already reviewed this trainer. Edit your review instead.',
  'review not found': 'This review no longer exists.',
  'rating must be between 1 and 5': 'Choose a rating from 1 to 5 stars.',
};

/** Capitalizes the first letter and ends the text with a full stop. */
export function toSentence(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}

/** Turns a raw API error message into a sentence suitable for the UI. */
export function getApiErrorMessage(status: number, rawMessage: string) {
  if (status >= 500) return 'The server could not complete your request. Please try again.';
  if (status === 413) return apiMessages['request is too large'];

  const message = rawMessage.trim();
  const known = apiMessages[message.toLowerCase()];
  if (known) return known;
  if (/^must upload between 1 and \d+ images$/i.test(message)) {
    return `Add 1–${MAX_PROFILE_IMAGES} profile photos.`;
  }
  if (/^profile cannot have more than \d+ images$/i.test(message)) {
    return `You can have up to ${MAX_PROFILE_IMAGES} photos.`;
  }
  if (status === 401) return apiMessages.unauthorized;
  return toSentence(message) || 'Something went wrong. Please try again.';
}
