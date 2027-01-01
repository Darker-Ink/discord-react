import { APIError } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { defineAlert } from '@/features/modals';

/** discord-api-types doesn't have this one. */
const TOO_MANY_MEMBERS = 30_033;

const getFailure = () => ({ title: intl.string(t.ERROR), subtitle: intl.string(t.ERROR_OCCURRED_TRY_AGAIN) });

const getLimitError = ({ code, status }: APIError) => {
  if (code === RESTJSONErrorCodes.MaximumActiveThreads) {
    return t.TOO_MANY_THREADS_MESSAGE;
  }

  if (code === RESTJSONErrorCodes.MaximumActiveAnnouncementThreads) {
    return t.TOO_MANY_ANNOUNCEMENT_THREADS_MESSAGE;
  }

  return status === 429 ? t.RATE_LIMITED : undefined;
};

const getReopenError = (error: APIError) => {
  return getLimitError(error) ?? (error.status === 403 ? t.CANNOT_UNARCHIVE_THREAD_NO_PERMISSION : undefined);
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
    return error instanceof APIError && error.code === TOO_MANY_MEMBERS
      ? { title: intl.string(t.CANNOT_JOIN_THREAD), subtitle: intl.string(t.TOO_MANY_MEMBERS_MESSAGE) }
      : getFailure();
  }),
};
