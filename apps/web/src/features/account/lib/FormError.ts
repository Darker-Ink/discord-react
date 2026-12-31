import { APIError } from '@discord-react/core';
import { UserError } from '@/features/modals';

/** What's wrong with each field, by the name the request gives it. */
export type FieldErrors = Record<string, string | undefined>;

/** A form with mistakes that can be found without asking Discord. */
export class FormError extends UserError {
  override name = 'FormError';

  constructor(
    message: string,
    readonly fields: FieldErrors,
  ) {
    super(message);
  }
}

export const getFieldErrors = (error: unknown): FieldErrors => {
  return error instanceof FormError || error instanceof APIError ? error.fields : {};
};
