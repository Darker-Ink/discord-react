import { getErrorMessage } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { STATUS_URL } from '@/shared/lib/statusPage';

/** An error whose message is written for people. */
export class UserError extends Error {
  override name = 'UserError';
}

const getText = (error: unknown) => (error instanceof UserError ? error.message : getErrorMessage(error));

/** What to show when something a modal did fails. Discord has one text for everything that came without one. */
export const errorMessage = (error: unknown) => {
  return getText(error) || intl.formatToPlainString(t.FORM_ERROR_GENERIC, { statusPageURL: STATUS_URL });
};
