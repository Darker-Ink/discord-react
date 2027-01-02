import { getEntryGuildIds } from '@discord/core';
import { client } from './client';

/** All servers in the order of the server list, the ones in folders too. */
export const getOrderedGuildIds = () => {
  const { guilds } = client.stores.guilds.getState();

  return client.stores.guildList
    .getState()
    .entries.flatMap(getEntryGuildIds)
    .filter((id) => guilds[id]);
};
