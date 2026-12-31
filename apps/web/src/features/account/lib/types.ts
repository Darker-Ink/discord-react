import type { APIUser } from 'discord-api-types/v10';

/** The parts of the current user that the account modals show. */
export type AccountUser = Pick<APIUser, 'id' | 'username'> &
  Partial<Pick<APIUser, 'email' | 'verified' | 'mfa_enabled'>> & {
    phone?: string | null;
  };
