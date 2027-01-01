import { MINUTE } from '@discord/core';
import { newServers } from '@discord/settings';
import { client } from '@/shared/lib/client';

/** Servers also arrive when they were down, and the clock of the device can be a bit off. */
const LONGEST_AGE = 5 * MINUTE;

/** Mutes servers when the user joins them, if they want that. Their own ones stay as they are. */
export const startMutingNewServers = () => {
  client.subscribe('GUILD_CREATE', ({ guild }) => {
    const isNew = guild.joined_at !== null && Math.abs(Date.now() - Date.parse(guild.joined_at)) < LONGEST_AGE;
    const isOwn = guild.owner_id === client.stores.currentUser.getState().user?.id;

    if (newServers.get('areMuted') && isNew && !isOwn) {
      void client.guilds.setMuted(guild.id, true);
    }
  });
};
