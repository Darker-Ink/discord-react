import { getGuildPermissions, Permissions, type User } from '@discord/core';
import { useGuild, useMember } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';

/** What the user can do about someone in a server, by their permissions and the order of roles. */
export const useModerationRights = (guildId: string, { id: userId }: Pick<User, 'id'>) => {
  const guild = useGuild(guildId);
  const member = useMember(guildId, userId);

  // What the user can do is the reason to look again.
  useGuildPermissions(guildId);

  const canManage = (permission: bigint) => client.permissions.canManageUser(guildId, permission, userId);
  const isAdmin = Boolean(guild && getGuildPermissions(guild, member, userId) & Permissions.Administrator);

  return {
    canManage,
    canKick: canManage(Permissions.KickMembers),
    canBan: canManage(Permissions.BanMembers),
    canTimeOut: !isAdmin && canManage(Permissions.ModerateMembers),
  };
};
