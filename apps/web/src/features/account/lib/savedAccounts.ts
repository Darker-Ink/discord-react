import type { Person } from '@/shared/lib/userNames';

/** An account that's logged in on this device. */
export interface SavedAccount {
  user: Person;

  /** Its login stopped working, so it has to log in again. */
  isLoggedOut?: boolean;
}

export const MAX_ACCOUNTS = 5;
