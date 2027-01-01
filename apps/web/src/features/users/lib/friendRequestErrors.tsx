import { APIError, ErrorCode } from '@discord-react/core';
import type { ReactNode } from 'react';
import { defineAlert } from '@/features/modals';
import type { AlertContent } from '@/features/modals';

const WRONG_USERNAME = 'Hm, didn’t work. Double check that the username is correct.';

/** Letters, numbers, underscores and dots, or the old kind of name with four digits. */
const USERNAME = /^[a-zA-Z0-9_\\.]+$/;
const OLD_USERNAME = /^(.+?@.+?\..+?|.+?#\d{4})$/;

/** What's wrong with a username before it's sent. */
export const validateUsername = (username: string) => {
  const isValid = USERNAME.test(username) || (username.includes('#') && OLD_USERNAME.test(username));

  return isValid ? null : WRONG_USERNAME;
};

export const getRequestError = (code: number, username: string): ReactNode => {
  switch (code) {
    case ErrorCode.FriendRequestsDisabled:
      return (
        <>
          <strong>{username}</strong> is not accepting friend requests. They’ll have to add you to become friends.
        </>
      );

    case ErrorCode.TooManyFriends:
      return "You've maxed out your friend list. Welcome to the elite 1,000 friends club!";

    case ErrorCode.AlreadyFriends:
      return "You're already friends with that user!";

    case ErrorCode.LimitedAccess:
      return 'Your account has limited access';

    case ErrorCode.TooManyFriendRequests:
      return "You've maxed out your pending outgoing friend requests.";

    default:
      return WRONG_USERNAME;
  }
};

const failed = defineAlert((content: AlertContent) => content);

const getAlert = (error: unknown, username: string): AlertContent => {
  if (!(error instanceof APIError)) {
    return { title: 'Friend request failed', subtitle: 'A network error has occurred.' };
  }

  if (error.status === 429) {
    return {
      title: 'WOAH THERE. WAY TOO SPICY',
      subtitle: "You're sending friend requests too quickly!",
      buttonText: 'Enter the chill zone',
    };
  }

  if (error.code === ErrorCode.VerificationRequired) {
    return {
      title: 'HOLD UP JUST A SEC.',
      subtitle:
        "You're going to need to claim your account and verify your e-mail before you can send a friend request.",
      buttonText: 'Enter the verification zone.',
    };
  }

  if (error.status >= 500) {
    return {
      title: 'Friend request failed',
      subtitle: 'An internal server error has occurred, please try again.',
    };
  }

  return { title: 'Friend request failed', subtitle: getRequestError(error.code, username) };
};

/** Whether Discord wants the user to confirm that they know the other person. */
export const needsConfirmation = (error: unknown) =>
  error instanceof APIError && error.code === ErrorCode.StrangerNotConfirmed;

export const showRequestError = (error: unknown, username: string) => failed.open(getAlert(error, username));
