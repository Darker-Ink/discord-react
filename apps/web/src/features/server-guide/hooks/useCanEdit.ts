import { GuildFeature, hasGuildFeature, Permissions, type Guild } from '@discord/core';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

/** Whether the user can change the server guide. */
export const useCanEdit = (guild: Guild) => {
  const { can } = useGuildPermissions(guild.id);

  return hasGuildFeature(guild, GuildFeature.Community) && can(Permissions.ManageGuild | Permissions.ManageRoles);
};
