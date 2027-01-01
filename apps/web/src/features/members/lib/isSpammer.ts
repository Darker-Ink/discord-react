import { UserFlags } from '@discord/core';
import { client } from '@/shared/lib/client';

/** Discord thinks that they send spam. */
export const isSpammer = (userId: string) => {
  const user = client.stores.users.getState().users[userId];

  return Boolean(((user?.public_flags ?? 0) | (user?.flags ?? 0)) & UserFlags.Spammer);
};
