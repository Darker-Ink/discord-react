import { getEntryGuildIds } from '@discord/core';
import type { APIUserProfile } from 'discord-mana';
import { client } from '@/shared/lib/client';

/** In the order of the server list. */
export const sortMutualGuilds = (guilds: APIUserProfile['mutual_guilds']) => {
  const order = client.stores.guildList.getState().entries.flatMap(getEntryGuildIds);

  return guilds && [...guilds].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
};

/** By name. */
export const sortMutualFriends = (friends: APIUserProfile['mutual_friends']) => {
  return friends && [...friends].sort((a, b) => (a.username.toLowerCase() < b.username.toLowerCase() ? -1 : 1));
};
