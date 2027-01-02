import { isGuest, isLurking } from '@discord/core';
import { client } from '@/shared/lib/client';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';

/** The servers that the user isn't a member of: those they look around in, and those they're a guest in. */
export const useVisitedGuildIds = () => {
  const userId = useCurrentUser()?.id ?? '';

  // Members are only looked at when the servers change, which a server does when the user joins it.
  const getMember = (guildId: string) => client.stores.members.getState().members[guildId]?.[userId];

  return useClientStore('guilds', ({ guilds }) =>
    Object.values(guilds)
      .filter((guild) => isLurking(guild, getMember(guild.id)) || isGuest(getMember(guild.id)))
      .map(({ id }) => id),
  );
};
