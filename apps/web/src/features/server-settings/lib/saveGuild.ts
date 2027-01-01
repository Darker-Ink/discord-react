import type { GuildChanges } from '@discord/core';
import { client } from '@/shared/lib/client';
import { untilChange } from '@/shared/lib/untilChange';

/** Waits until what the request changed about the server arrives in the stores. */
export const untilGuildChanges = (guildId: string, request: () => Promise<unknown>) => {
  return untilChange(client.stores.guilds, ({ guilds }) => guilds[guildId], request);
};

/** Changes the server, and waits until that arrives in the stores. */
export const saveGuild = (guildId: string, changes: GuildChanges) => {
  return untilGuildChanges(guildId, () => client.guilds.update(guildId, changes));
};
