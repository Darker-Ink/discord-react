import type { FieldErrors } from '@/features/modals';

interface FormErrors {
  error?: string;
  fieldErrors: FieldErrors;
}

/** What none of the fields shows, like an error of a field that the form doesn't have. */
export const getGeneralError = ({ error, fieldErrors }: FormErrors, fields: string[]) => {
  const isShown = fields.some((field) => fieldErrors[field]);

  return error ?? (isShown ? undefined : Object.values(fieldErrors).find(Boolean));
};
