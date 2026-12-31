import { ErrorCode } from '@core/constants';
import { APIError } from '@core/rest';

/** Things that stop a login with the right password. */
export type LoginIssue = 'disabled' | 'scheduled-for-deletion' | 'phone-verification' | 'suspended';

const ISSUES = new Map<number, LoginIssue>([
  [ErrorCode.AccountDisabled, 'disabled'],
  [ErrorCode.AccountScheduledForDeletion, 'scheduled-for-deletion'],
  [ErrorCode.PhoneVerificationRequired, 'phone-verification'],
]);

/** Null for all other errors, like a wrong password. */
export const getLoginIssue = (error: unknown): LoginIssue | null => {
  if (!(error instanceof APIError)) {
    return null;
  }

  // This answer has no error code, only a token for the appeal.
  return 'suspended_user_token' in error.body ? 'suspended' : (ISSUES.get(error.code) ?? null);
};
