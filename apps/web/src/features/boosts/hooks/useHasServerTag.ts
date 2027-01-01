import { ClientGuildFeature, hasGuildFeature } from '@discord/core';
import { useGuild } from '@/shared/hooks/useEntities';

/** The packs of badges need the server's tag. */
export const useHasServerTag = (guildId: string) => {
  const guild = useGuild(guildId);

  return guild !== undefined && hasGuildFeature(guild, ClientGuildFeature.ServerTag);
};
