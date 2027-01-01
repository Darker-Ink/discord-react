import { APIError } from '@discord-react/core';
import type { ReactNode } from 'react';
import type { AlertContent } from '@/features/modals';

const RATE_LIMITED = 429;
const SERVER_ERROR = 500;
const TOO_MANY_BLOCKED = 30059;
const EMAIL_NOT_VERIFIED = 40002;
const ACCOUNT_LIMITED = 40068;
const NEEDS_CONFIRMATION = 80013;

/** Someone else explains these, like the banner about a limited account. */
const isExplainedElsewhere = (code: number) => code === ACCOUNT_LIMITED || (code >= 340_000 && code <= 349_999);

const REASONS: Record<number, (username: string) => ReactNode> = {
  30002: () => "You've maxed out your friend list. Welcome to the elite 1,000 friends club!",
  30078: () => "You've maxed out your pending outgoing friend requests.",
  80007: () => "You're already friends with that user!",

  80000: (username) => (
    <>
      <strong>{username}</strong> is not accepting friend requests. They’ll have to add you to become friends.
    </>
  ),
};

/** They have nothing in common with you, so Discord wants to know whether you're sure. */
export const needsConfirmation = (error: unknown) => error instanceof APIError && error.code === NEEDS_CONFIRMATION;

const describeServerError = (error: unknown) => {
  if (!(error instanceof APIError)) {
    return 'A network error has occurred.';
  }

  return error.status >= SERVER_ERROR ? 'An internal server error has occurred, please try again.' : undefined;
};

export const describeBlockError = (error: unknown): AlertContent => {
  if (error instanceof APIError && error.status === RATE_LIMITED) {
    return { title: 'You are being rate limited.', subtitle: 'Too fast! Wait a bit and try again.' };
  }

  const isFull = error instanceof APIError && error.code === TOO_MANY_BLOCKED;

  return {
    title: 'Oops, something went wrong...',
    subtitle:
      describeServerError(error) ??
      (isFull ? "You've maxed out your block list." : 'An error occurred, please try again.'),
  };
};

/** Null when there's nothing to say about it. */
export const describeFriendRequestError = (error: unknown, username: string): AlertContent | null => {
  const title = 'Friend request failed';
  const serverError = describeServerError(error);

  if (serverError || !(error instanceof APIError)) {
    return { title, subtitle: serverError };
  }

  const { status, code } = error;

  if (status === RATE_LIMITED) {
    return {
      title: 'WOAH THERE. WAY TOO SPICY',
      subtitle: "You're sending friend requests too quickly!",
      buttonText: 'Enter the chill zone',
    };
  }

  if (code === EMAIL_NOT_VERIFIED) {
    return {
      title: 'HOLD UP JUST A SEC.',
      subtitle:
        "You're going to need to claim your account and verify your e-mail before you can send a friend request.",
      buttonText: 'Enter the verification zone.',
    };
  }

  if (isExplainedElsewhere(code)) {
    return null;
  }

  return {
    title,
    subtitle: REASONS[code]?.(username) ?? 'Hm, didn’t work. Double check that the username is correct.',
  };
};
