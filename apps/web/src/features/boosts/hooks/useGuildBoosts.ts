import { getBoostCounts, Permissions, type GuildEntitlement, type Powerup } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

const NO_POWERUPS: Powerup[] = [];
const NO_ENTITLEMENTS: GuildEntitlement[] = [];

/** What a server can get for its boosts, what it has, and how many boosts are left. */
export const useGuildBoosts = (guildId: string) => {
  const guild = useGuild(guildId);
  const { can } = useGuildPermissions(guildId);
  const catalog = useClientStore('powerups', (state) => state.catalog[guildId]?.value);
  const entitlements = useClientStore('powerups', (state) => state.entitlements[guildId]?.value);

  const counts = useMemo(() => {
    return guild && entitlements
      ? getBoostCounts(guild, entitlements)
      : { available: 0, spent: 0, total: guild?.premium_subscription_count ?? 0 };
  }, [guild, entitlements]);

  return {
    guild,
    counts,
    catalog: catalog ?? NO_POWERUPS,
    hasCatalog: catalog !== undefined,
    entitlements: entitlements ?? NO_ENTITLEMENTS,

    /** Who can use the server's boosts. Others only look. */
    canManage: can(Permissions.Administrator),
  };
};
