import { ClientGuildFeature, hasGuildFeature, Permissions } from '@discord/core';
import { useGuild } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

/** What the user can do with the members of a server all at once. */
export const useTableRights = (guildId: string) => {
  const guild = useGuild(guildId);
  const { can } = useGuildPermissions(guildId);
  const canManage = can(Permissions.ManageGuild);

  return {
    /** Only they know how people joined. */
    canSeeOrigins: canManage,

    canSelect: canManage && can(Permissions.BanMembers),

    canPrune:
      guild && hasGuildFeature(guild, ClientGuildFeature.PruneRequiresAdmin)
        ? can(Permissions.Administrator)
        : canManage && can(Permissions.KickMembers),
  };
};
