import type { Channel, Member, User } from '@discord-react/core';
import type { APIResolvedUser } from 'discord-mana';

/** A user, with the nickname to show them by if there is one. */
export type Person = APIResolvedUser & { nick?: string | null };

type NamedUser = Pick<User, 'username'> & Partial<Pick<User, 'global_name'>> & Pick<Person, 'nick'>;

export const getDisplayName = (user: NamedUser | undefined, member?: Pick<Member, 'nick'>) => {
  return member?.nick || user?.nick || user?.global_name || user?.username || 'Unknown User';
};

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
