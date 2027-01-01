import type { GuildChanges } from '@discord/core';
import { client } from '@/shared/lib/client';
import { waitForState } from '@/shared/lib/waitForState';

/** It tells everyone about a change right away. When nothing really changed, it doesn't. */
const MAX_WAIT = 2000;

/** Waits until what the request changed about the server arrives in the stores. */
export const untilGuildChanges = async (guildId: string, request: () => Promise<unknown>) => {
  const { guilds } = client.stores;
  const before = guilds.getState().guilds[guildId];

  const arrival = waitForState(guilds, (state) => state.guilds[guildId] !== before);

  await request();
  await Promise.race([arrival, new Promise((resolve) => setTimeout(resolve, MAX_WAIT))]);
};

/** Changes the server, and waits until that arrives in the stores. */
export const saveGuild = (guildId: string, changes: GuildChanges) => {
  return untilGuildChanges(guildId, () => client.guilds.update(guildId, changes));
};
