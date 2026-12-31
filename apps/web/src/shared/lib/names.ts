import { getDisplayName, type Channel, type NamedUser } from '@discord-react/core';
import type { APIResolvedUser } from 'discord-mana';

export { getDisplayName };

/** A user, with the nickname to show them by if there is one. */
export type Person = APIResolvedUser & { nick?: string | null };

export const getDisplayNames = (users: (NamedUser | undefined)[]) => {
  return users.map((user) => getDisplayName(user)).join(', ');
};

/** The unique name. Bots can still have the old one with four digits. */
export const getUserTag = ({ username, discriminator }: Pick<Person, 'username' | 'discriminator'>) => {
  return Number(discriminator) > 0 ? `${username}#${discriminator}` : username;
};

/** `users` are the other people in the DM. */
export const getPrivateChannelName = ({ name }: Pick<Channel, 'name'>, users: (NamedUser | undefined)[]) => {
  return name || getDisplayNames(users) || 'Unnamed';
};
