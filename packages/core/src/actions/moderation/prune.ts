import type { ActionContext } from '@core/actions/context';
import { Routes } from '@core/constants';

interface PruneOptions {
  /** How long they've been away. */
  days: number;

  /** Normally only members without roles are removed. Ones with these roles are too. */
  roleIds?: string[];
}

/** Removing members who haven't been online for a while. */
export const createPruneActions = ({ rest }: ActionContext) => ({
  /** How many it would be. Null when the server is too big to say. */
  countPrunable: async (guildId: string, { days, roleIds }: PruneOptions) => {
    const { pruned } = await rest.get<{ pruned: number | null }>(Routes.members.prune(guildId), {
      query: { days, include_roles: roleIds },
    });

    return pruned;
  },

  /** Counts them in the background. The numbers come with `GUILD_PRUNE_UPDATE`, for servers of any size. */
  startPruneCount: (guildId: string, { days, roleIds }: PruneOptions) => {
    return rest.get(Routes.members.pruneCount(guildId), { query: { days, include_roles: roleIds } });
  },

  prune: (guildId: string, { days, roleIds }: PruneOptions) => {
    return rest.post(Routes.members.prune(guildId), {
      body: { days, compute_prune_count: false, include_roles: roleIds },
    });
  },
});
