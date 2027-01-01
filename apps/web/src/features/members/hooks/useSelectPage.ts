import { Permissions } from '@discord/core';
import { clearSelection, selectMembers, useSelection } from '@/features/members/lib/selection';
import { client } from '@/shared/lib/client';
import { useTableRights } from './useTableRights';

/** Only people who the user may ban can be picked. */
export const canPickMember = (guildId: string, userId: string) => {
  return client.permissions.canManageUser(guildId, Permissions.BanMembers, userId);
};

/** The checkbox over the others, for everyone on the page. */
export const useSelectPage = (guildId: string, userIds: string[]) => {
  const { canSelect } = useTableRights(guildId);
  const selection = useSelection(guildId);
  const available = canSelect ? userIds.filter((id) => canPickMember(guildId, id)) : [];
  const canSelectAny = available.length > 0;
  const isEveryoneSelected = available.every((id) => selection.has(id));

  return {
    canSelectAny,
    isEveryoneSelected,

    toggleAll: () => {
      if (canSelectAny && isEveryoneSelected) {
        clearSelection(guildId);
      } else if (canSelectAny) {
        selectMembers(guildId, available);
      }
    },
  };
};
