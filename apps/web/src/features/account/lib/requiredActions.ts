import { RequiredAction, type User } from '@discord/core';

export type VerificationWay = 'email' | 'phone' | 'reverifyEmail' | 'reverifyPhone';

/** What the user can pick from. Actions that aren't here have a window of their own. */
const WAYS: Record<string, VerificationWay[]> = {
  [RequiredAction.VerifyEmail]: ['email'],
  [RequiredAction.VerifyPhone]: ['phone'],
  [RequiredAction.ReverifyEmail]: ['reverifyEmail'],
  [RequiredAction.ReverifyPhone]: ['reverifyPhone'],
  [RequiredAction.VerifyEmailOrPhone]: ['email', 'phone'],
  [RequiredAction.ReverifyEmailOrVerifyPhone]: ['phone', 'reverifyEmail'],
  [RequiredAction.VerifyEmailOrReverifyPhone]: ['email', 'reverifyPhone'],
  [RequiredAction.ReverifyEmailOrPhone]: ['reverifyEmail', 'reverifyPhone'],
};

const NO_WAYS: VerificationWay[] = [];

export const getVerificationWays = (action: string | null) => WAYS[action ?? ''] ?? NO_WAYS;

/** Discord wants the address that's already there to be checked again. */
export const isEmailReverification = (action: string | null) => getVerificationWays(action).includes('reverifyEmail');

/** Without a number there's nothing to check again, so it's added like a new one. */
export const isPhoneReverification = (action: string | null, user: User | null) => {
  return !!user?.phone && getVerificationWays(action).includes('reverifyPhone');
};
