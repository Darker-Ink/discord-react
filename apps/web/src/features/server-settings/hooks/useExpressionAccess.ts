import { Permissions } from '@discord/core';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

/** What the user can do with a server's emojis, stickers and sounds. */
export const useExpressionAccess = (guildId: string) => {
  const { can } = useGuildPermissions(guildId);
  const userId = useCurrentUser()?.id;
  const canCreate = can(Permissions.CreateGuildExpressions);

  return {
    canCreate,

    /** Who can add some can also change their own. */
    canManage: (authorId: string | undefined) => {
      return can(Permissions.ManageGuildExpressions) || (canCreate && !!authorId && authorId === userId);
    },
  };
};
