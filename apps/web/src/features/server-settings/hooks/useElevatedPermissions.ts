import { getDiscordPermissions, usePermissionsI18n } from 'discord-mana';

/** Gives the names of the permissions in a role that only moderators should have. */
export const useElevatedPermissions = () => {
  const text = usePermissionsI18n();

  return (permissions: string) =>
    getDiscordPermissions(text)
      .filter(({ elevated, flag }) => elevated && (BigInt(permissions) & flag) !== 0n)
      .map(({ title }) => title);
};
