import { Permissions, type Guild, type Member, type Role } from '@discord/core';
import { DISCORD_ELEVATED_PERMISSIONS, type Permission } from 'discord-mana';
import { usePermissionSections } from '@/features/server-settings/hooks/usePermissionSections';

const MODERATOR_PERMISSIONS = new Set<string>([
  ...DISCORD_ELEVATED_PERMISSIONS,
  'MANAGE_GUILD_EXPRESSIONS',
  'CREATE_GUILD_EXPRESSIONS',
  'MANAGE_EVENTS',
  'CREATE_EVENTS',
  'MENTION_EVERYONE',
  'MANAGE_WEBHOOKS',
  'MANAGE_OFFICIAL_MESSAGES',
]);

const ELEVATED_PERMISSIONS = new Set<string>(DISCORD_ELEVATED_PERMISSIONS);

export interface GrantedPermission extends Permission {
  /** The name of its section. */
  category: string;

  /** What gives it to them, @everyone at the end. */
  roles: Role[];

  /** Nobody has to give it to the owner. */
  isFromOwnership: boolean;

  /** More dangerous than the others. */
  isElevated: boolean;

  isForModerators: boolean;
}

/** What someone can do in a server, and the roles that let them. */
export const useGrantedPermissions = (guild: Guild, member: Member): GrantedPermission[] => {
  const sections = usePermissionSections(guild);
  const isFromOwnership = guild.owner_id === member.user_id;
  const roles = [...member.roles, guild.id].flatMap((id) => guild.roles[id] ?? []);

  return sections.flatMap(({ title, permissions }) =>
    permissions.flatMap((permission) => {
      const flag = BigInt(permission.flag ?? 0);

      const givers = roles.filter((role) => {
        const given = BigInt(role.permissions);

        return Boolean(given & Permissions.Administrator) || (given & flag) === flag;
      });

      return givers.length > 0 || isFromOwnership
        ? [
            {
              ...permission,
              category: String(title),
              roles: givers,
              isFromOwnership,
              isElevated: ELEVATED_PERMISSIONS.has(permission.id),
              isForModerators: MODERATOR_PERMISSIONS.has(permission.id),
            },
          ]
        : [];
    }),
  );
};
