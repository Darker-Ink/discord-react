import { PowerupSku } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** How many members have a role with a gradient. Only for the perk that gives them. */
export const useGradientMemberCount = (guildId: string, skuId: string) => {
  const guild = useGuild(guildId);
  const counts = useClientStore('memberCounts', (state) => state.roles[guildId]);
  const isNeeded = skuId === PowerupSku.RoleStyles;

  useEffect(() => {
    if (isNeeded) {
      client.members.countRoles(guildId).catch(() => undefined);
    }
  }, [guildId, isNeeded]);

  return Object.values(guild?.roles ?? {})
    .filter(({ colors }) => typeof colors?.secondary_color === 'number')
    .reduce((sum, { id }) => sum + (counts?.[id] ?? 0), 0);
};
