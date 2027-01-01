import { HttpStatus, ErrorCode, APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineAlert } from '@/features/modals';

const getFailure = () => ({ title: intl.string(t.ERROR), subtitle: intl.string(t.ERROR_OCCURRED_TRY_AGAIN) });

const getLimitError = ({ code, status }: APIError) => {
  if (code === ErrorCode.TooManyThreads) {
    return t.TOO_MANY_THREADS_MESSAGE;
  }

  if (code === ErrorCode.TooManyAnnouncementThreads) {
    return t.TOO_MANY_ANNOUNCEMENT_THREADS_MESSAGE;
  }

  return status === HttpStatus.TooManyRequests ? t.RATE_LIMITED : undefined;
};

const getReopenError = (error: APIError) => {
  return (
    getLimitError(error) ??
    (error.status === HttpStatus.Forbidden ? t.CANNOT_UNARCHIVE_THREAD_NO_PERMISSION : undefined)
  );
};

export const threadAlerts = {
  createFailed: defineAlert(({ error }: { error: unknown }) => {
    const message = error instanceof APIError ? getLimitError(error) : undefined;

    return message ? { title: intl.string(t.CANNOT_CREATE_THREAD), subtitle: intl.string(message) } : getFailure();
  }),

  reopenFailed: defineAlert(({ error }: { error: unknown }) => {
    const message = error instanceof APIError ? getReopenError(error) : undefined;

    return message ? { title: intl.string(t.CANNOT_UNARCHIVE_THREAD), subtitle: intl.string(message) } : getFailure();
  }),

  joinFailed: defineAlert(({ error }: { error: unknown }) => {
    return error instanceof APIError && error.code === ErrorCode.TooManyThreadMembers
      ? { title: intl.string(t.CANNOT_JOIN_THREAD), subtitle: intl.string(t.TOO_MANY_MEMBERS_MESSAGE) }
      : getFailure();
  }),
};
