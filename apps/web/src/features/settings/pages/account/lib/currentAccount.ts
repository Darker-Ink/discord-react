import type { User } from '@discord/core';
import { client } from '@/shared/lib/client';

/** Without an email or a phone number there's no way to log in again. */
export const isClaimed = ({ email, phone }: User) => Boolean(email ?? phone);

/** Calls it with the user's own account, when they're still logged in. */
export const withAccount =
  <Result>(action: (user: User) => Result) =>
  () => {
    const { user } = client.stores.currentUser.getState();

    return user ? action(user) : undefined;
  };
