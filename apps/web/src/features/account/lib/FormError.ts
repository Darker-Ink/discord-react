import { UserError } from '@/features/modals';

/** What's wrong with each field, by the name the request gives it. */
export type FieldErrors = Record<string, string | undefined>;

/**
 * A form that was refused, with a message for each field that needs fixing. The account forms show those under the
 * fields, so `request` should throw this for them.
 */
export class FormError extends UserError {
  override name = 'FormError';

  constructor(
    message: string,
    readonly fields: FieldErrors = {},

    /** The rest of the answer. */
    readonly data?: unknown,
  ) {
    super(message);
  }
}
