import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './users' };

export default defineMessages({
  BLOCKED_USER_SUCCESS_TOAST: '{username} blocked',
  IGNORED_USER_SUCCESS_TOAST: '{username} ignored',
  SELF_REMEDIATION_ERROR_GENERIC_TOAST: 'Something went wrong! Please try again later.',
  UNBLOCKED_USER_SUCCESS_TOAST: '{username} unblocked',
  UNIGNORED_USER_SUCCESS_TOAST: '{username} unignored',
});
