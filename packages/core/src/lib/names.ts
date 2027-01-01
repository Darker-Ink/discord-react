import type { Member, User } from '@core/types';

/** `nick` is what the user calls a friend. */
export type NamedUser = Pick<User, 'username'> & Partial<Pick<User, 'global_name'>> & { nick?: string | null };

/** Discord shows question marks for someone it doesn't know, in every language. */
const UNKNOWN_NAME = '???';

export const getDisplayName = (user: NamedUser | undefined, member?: Pick<Member, 'nick'>) => {
  return member?.nick || user?.nick || user?.global_name || user?.username || UNKNOWN_NAME;
};
