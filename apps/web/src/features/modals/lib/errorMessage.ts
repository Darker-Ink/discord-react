import { getErrorMessage } from '@discord-react/core';

/** An error whose message is written for people. */
export class UserError extends Error {
  override name = 'UserError';
}

/** What to show when something a modal did fails. */
export const errorMessage = (error: unknown) => {
  return error instanceof UserError ? error.message : getErrorMessage(error);
};
