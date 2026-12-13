type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function getFieldLabel(form: HTMLFormElement, field: FormField) {
  const label =
    field.dataset.fieldLabel ||
    field.closest('label')?.querySelector('span')?.textContent ||
    (field.id ? form.querySelector(`label[for="${field.id}"]`)?.textContent : '') ||
    field.getAttribute('aria-label') ||
    field.name;
  return label.trim();
}

/** Builds a consistent English message from the field's validity state. */
function getFieldMessage(field: FormField, label: string) {
  const { validity } = field;
  const input = field instanceof HTMLInputElement ? field : null;

  if (validity.customError) return field.validationMessage;
  if (validity.valueMissing) {
    return field instanceof HTMLSelectElement ? `Select ${label.toLowerCase()}.` : `${label} is required.`;
  }
  if (validity.typeMismatch && input?.type === 'email') return 'Enter a valid email address.';
  if (validity.badInput) return `${label} must be a number.`;
  if (validity.tooShort && input) return `${label} must be at least ${input.minLength} characters.`;
  if (validity.tooLong && input) return `${label} must be at most ${input.maxLength} characters.`;
  if (validity.rangeUnderflow && input) return `${label} must be at least ${input.min}.`;
  if (validity.rangeOverflow && input) return `${label} must be at most ${input.max}.`;
  if (validity.stepMismatch) return `${label} can have at most 2 decimal places.`;
  return `Check ${label.toLowerCase()}.`;
}

/** Returns a message for the first invalid field, or an empty string when the form is valid. */
export function getFormError(form: HTMLFormElement) {
  const field = form.querySelector<FormField>('input:invalid, select:invalid, textarea:invalid');
  if (!field) return '';
  return getFieldMessage(field, getFieldLabel(form, field));
}
