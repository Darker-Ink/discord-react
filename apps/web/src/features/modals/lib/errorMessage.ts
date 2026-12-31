const GENERIC_ERROR = 'Something went wrong. Please try again.';

/** What to show when a request fails. Throw a `UserError` for something more useful. */
export const errorMessage = (error: unknown) => (error instanceof UserError ? error.message : GENERIC_ERROR);

/** An error whose message is written for people. */
export class UserError extends Error {
  override name = 'UserError';
}
