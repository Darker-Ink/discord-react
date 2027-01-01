import { getDisplayName, PROVISIONAL_ACCOUNT_FLAG, type Channel, type NamedUser, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIResolvedUser } from 'discord-mana';
import { client } from './client';

export { getDisplayName };

/** A user, with the nickname to show them by if there is one. */
export type Person = APIResolvedUser & { nick?: string | null };

export const getDisplayNames = (users: (NamedUser | undefined)[]) => {
  return users.map((user) => getDisplayName(user)).join(', ');
};

/** The unique name. Bots can still have the old one with four digits. */
/** Only bots and old accounts still have one. */
export const hasDiscriminator = ({ discriminator }: Pick<Person, 'discriminator'>) => {
  return Boolean(discriminator) && discriminator !== '0';
};

export const getUserTag = ({ username, discriminator }: Pick<Person, 'username' | 'discriminator'>) => {
  return Number(discriminator) > 0 ? `${username}#${discriminator}` : username;
};

/** The display name with the unique name behind it, like `Alice (alice42)`. */
export const getFullName = (user: NamedUser | undefined) => {
  const name = getDisplayName(user);

  return user && name !== user.username ? `${name} (${user.username})` : name;
};

/** When everyone else has left a group, it's the only name it has. */
const getLonelyGroupName = () => {
  return intl.formatToPlainString(t.GROUP_DM_ALONE, {
    name: getDisplayName(client.stores.currentUser.getState().user ?? undefined),
  });
};

/** `users` are the other people in the DM. */
export const getPrivateChannelName = ({ name }: Pick<Channel, 'name'>, users: (NamedUser | undefined)[]) => {
  return name || getDisplayNames(users) || getLonelyGroupName();
};

/** They only have an account for a game, without a username or calls. */
export const isProvisional = ({ flags = 0, public_flags: publicFlags = 0 }: User) => {
  return ((flags | publicFlags) & PROVISIONAL_ACCOUNT_FLAG) !== 0;
};
