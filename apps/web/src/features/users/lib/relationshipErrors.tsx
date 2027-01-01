import { APIError, ErrorCode, getLimitedTarget } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import type { ReactNode } from 'react';
import type { AlertContent } from '@/features/modals';

/** Letters, numbers, underscores and dots, or the old kind of name with four digits. */
const USERNAME = /^[a-zA-Z0-9_\\.]+$/;
const OLD_USERNAME = /^(.+?@.+?\..+?|.+?#\d{4})$/;

const RATE_LIMITED = 429;
const SERVER_ERROR = 500;

/** What's wrong with a username before it's sent. */
export const validateUsername = (username: string) => {
  const isValid = USERNAME.test(username) || (username.includes('#') && OLD_USERNAME.test(username));

  return isValid ? null : intl.string(t.POMELO_ADD_FRIEND_ERROR);
};

/** They have nothing in common with you, so Discord wants to know whether you're sure. */
export const needsConfirmation = (error: unknown) => {
  return error instanceof APIError && error.code === ErrorCode.StrangerNotConfirmed;
};

const describeServerError = (error: unknown) => {
  if (!(error instanceof APIError)) {
    return intl.string(t.NETWORK_ERROR_REST_REQUEST);
  }

  return error.status >= SERVER_ERROR ? intl.string(t.INTERNAL_SERVER_ERROR) : undefined;
};

const describeCode = (code: number, username: string): ReactNode => {
  if (code === ErrorCode.LimitedAccess || code === ErrorCode.FriendRequestsLimited) {
    return intl.string(t.LIMITED_ACCESS_INFO_MODAL_HEADING);
  }

  switch (code) {
    case ErrorCode.FriendRequestsDisabled:
      return intl.format(t.ADD_FRIEND_ERROR_INVALID_DISCORD_TAG, { discordTag: username });

    case ErrorCode.TooManyFriends:
      return intl.string(t.ADD_FRIEND_ERROR_TOO_MANY_FRIENDS);

    case ErrorCode.AlreadyFriends:
      return intl.string(t.ADD_FRIEND_ERROR_ALREADY_FRIENDS);

    case ErrorCode.TooManyBlockedUsers:
      return intl.string(t.BLOCK_USER_ERROR_TOO_MANY_BLOCKED_USERS);

    case ErrorCode.TooManyFriendRequests:
      return intl.string(t.ADD_FRIEND_ERROR_TOO_MANY_PENDING_OUTGOING);

    default:
      return intl.string(t.POMELO_ADD_FRIEND_ERROR);
  }
};

/** Why a friend request wasn't sent, for under a field. */
export const getFriendRequestError = (error: unknown, username: string): ReactNode => {
  return describeServerError(error) ?? describeCode(error instanceof APIError ? error.code : 0, username);
};

export const describeBlockError = (error: unknown): AlertContent => {
  if (error instanceof APIError && error.status === RATE_LIMITED) {
    return { title: intl.string(t.RATE_LIMITED), subtitle: intl.string(t.RATE_LIMITED_TRY_AGAIN) };
  }

  const isFull = error instanceof APIError && error.code === ErrorCode.TooManyBlockedUsers;
  const reason = isFull ? t.BLOCK_USER_ERROR_TOO_MANY_BLOCKED_USERS : t.ERROR_OCCURRED_TRY_AGAIN;

  return {
    title: intl.string(t.ERROR_GENERIC_TITLE),
    subtitle: describeServerError(error) ?? intl.string(reason),
  };
};

/** Null when something else explains it, like the banner about a limited account. */
export const describeFriendRequestError = (error: unknown, username: string): AlertContent | null => {
  if (error instanceof APIError) {
    if (error.status === RATE_LIMITED) {
      return {
        title: intl.string(t.FRIEND_REQUEST_RATE_LIMITED_HEADER),
        subtitle: intl.string(t.FRIEND_REQUEST_RATE_LIMITED_BODY),
        buttonText: intl.string(t.FRIEND_REQUEST_RATE_LIMITED_BUTTON),
      };
    }

    if (error.code === ErrorCode.VerificationRequired) {
      return {
        title: intl.string(t.FRIEND_REQUEST_REQUIRES_EMAIL_VALIDATION_HEADER),
        subtitle: intl.string(t.FRIEND_REQUEST_REQUIRES_EMAIL_VALIDATION_BODY),
        buttonText: intl.string(t.FRIEND_REQUEST_REQUIRES_EMAIL_VALIDATION_BUTTON),
      };
    }

    if (error.code === ErrorCode.LimitedAccess || getLimitedTarget(error) === 'account') {
      return null;
    }
  }

  return { title: intl.string(t.FRIEND_REQUEST_FAILED_HEADER), subtitle: getFriendRequestError(error, username) };
};
