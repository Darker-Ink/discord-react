import type { APIResolvedUser } from 'discord-mana';

/** A user, with the nickname to show them by if there is one. */
export type Person = APIResolvedUser & { nick?: string | null };

export const getDisplayName = (user: Person) => user.nick || user.global_name || user.username;

/** The unique name. Bots can still have the old one with four digits. */
export const getUserTag = ({ username, discriminator }: Pick<Person, 'username' | 'discriminator'>) => {
  return Number(discriminator) > 0 ? `${username}#${discriminator}` : username;
};
