import { getEntryGuildIds, type Guild } from '@discord-react/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** All servers in the order of the server list, the ones in folders too. */
export const useOrderedGuilds = (): Guild[] => {
  const entries = useClientStore('guildList', (state) => state.entries);
  const guilds = useClientStore('guilds', (state) => state.guilds);

  return entries.flatMap(getEntryGuildIds).flatMap((id) => guilds[id] ?? []);
};
