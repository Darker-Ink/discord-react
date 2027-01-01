import { ErrorCode } from '@discord-react/core';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { UserError } from '@/features/modals';

const MESSAGES: Partial<Record<number, string>> = {
  [RESTJSONErrorCodes.UnknownInvite]: 'The invite is invalid or has expired.',
  [RESTJSONErrorCodes.MaximumNumberOfGuildsReached]: 'You must leave a server first to join.',
  [RESTJSONErrorCodes.MaximumNumberOfServerMembersReached]: 'This server is currently full. Please try again later.',
  [RESTJSONErrorCodes.ServerNotAvailableInYourLocation]: 'This server is not available in your location.',
  [ErrorCode.InvitesPaused]: 'Invites are currently paused for this server. Please try again later.',
  [ErrorCode.UnderMinimumAge]: "You can't join this server because of your age group.",
};

/** Turns what Discord answers to an invite into something to show. */
export const toInviteError = (error: unknown) => {
  const code = error instanceof Object && 'code' in error ? Number(error.code) : 0;

  return new UserError(MESSAGES[code] ?? 'Unable to accept invite');
};
