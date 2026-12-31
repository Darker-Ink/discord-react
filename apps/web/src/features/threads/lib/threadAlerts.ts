import { APIError } from '@discord-react/core';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { defineAlert } from '@/features/modals';

/** discord-api-types doesn't have this one. */
const TOO_MANY_MEMBERS = 30_033;

const FAILED = { title: 'Error', subtitle: 'An error occurred, please try again.' };

const describeLimit = (kind: string) => {
  return `This server has reached the maximum number of ${kind}. Free up space by archiving a thread.`;
};

const getReopenError = ({ code, status }: APIError) => {
  if (code === RESTJSONErrorCodes.MaximumActiveThreads) {
    return describeLimit('active threads');
  }

  if (code === RESTJSONErrorCodes.MaximumActiveAnnouncementThreads) {
    return describeLimit('active announcement threads');
  }

  if (status === 429) {
    return 'You are being rate limited.';
  }

  return status === 403 ? 'This thread is archived.' : undefined;
};

export const threadAlerts = {
  reopenFailed: defineAlert(({ error }: { error: unknown }) => {
    const subtitle = error instanceof APIError ? getReopenError(error) : undefined;

    return subtitle ? { title: 'Cannot reopen thread', subtitle } : FAILED;
  }),

  joinFailed: defineAlert(({ error }: { error: unknown }) => {
    return error instanceof APIError && error.code === TOO_MANY_MEMBERS
      ? { title: 'Cannot join thread', subtitle: 'This thread has reached the maximum possible number of members.' }
      : FAILED;
  }),
};
