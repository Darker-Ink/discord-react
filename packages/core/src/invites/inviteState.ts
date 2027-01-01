import { ErrorCode } from '@core/constants';
import type { Loadable } from '@core/lib';
import { APIError } from '@core/rest';
import type { Invite } from '@core/types';

/**
 * - `expired`: it doesn't exist, or not anymore
 * - `banned`: the user is banned from the server
 * - `failed`: Discord couldn't be asked, so it's worth another try
 */
export type InviteState = 'loading' | 'loaded' | 'expired' | 'banned' | 'failed';

/** Errors that say nothing about the invite itself. */
const isTransient = (error: unknown) => {
  return !(error instanceof APIError) || error.status >= 500 || error.status === 429 || error.status === 408;
};

export const getInviteState = (invite: Loadable<Invite> | undefined): InviteState => {
  if (!invite || invite.isLoading) {
    return 'loading';
  }

  if (invite.error === undefined) {
    return 'loaded';
  }

  if (invite.error instanceof APIError && invite.error.code === ErrorCode.UserBanned) {
    return 'banned';
  }

  return isTransient(invite.error) ? 'failed' : 'expired';
};
