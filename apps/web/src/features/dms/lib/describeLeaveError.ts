import { intl, t } from '@discord/i18n';
import { HttpStatus, APIError } from '@discord/core';

const getRetryAfter = ({ body }: APIError) => {
  return 'retry_after' in body && typeof body.retry_after === 'number' ? body.retry_after : 0;
};

/** Why leaving many groups at once didn't work. */
export const describeLeaveError = (error: unknown) => {
  const status = error instanceof APIError ? error.status : undefined;

  if (status === HttpStatus.Conflict) {
    return intl.string(t.CLEAN_UP_INACTIVE_GDMS_IN_PROGRESS_TOAST);
  }

  if (error instanceof APIError && status === HttpStatus.TooManyRequests) {
    const seconds = Math.ceil(getRetryAfter(error));

    return seconds > 0
      ? intl.formatToPlainString(t.CLEAN_UP_INACTIVE_GDMS_RATE_LIMITED_TOAST, { seconds })
      : intl.string(t.CLEAN_UP_INACTIVE_GDMS_RATE_LIMITED_FALLBACK_TOAST);
  }

  return intl.string(t.CLEAN_UP_INACTIVE_GDMS_ERROR_TOAST);
};
