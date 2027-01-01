import { NitroType } from '@discord/core';
import { UserFlags } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';

const MAX_SERVERS = 100;

/** Nitro and people who work at Discord get more servers. */
export const hasReachedServerLimit = () => {
  const { user } = client.stores.currentUser.getState();
  const isStaff = ((user?.flags ?? 0) & UserFlags.Staff) !== 0;
  const hasMore = isStaff || user?.premium_type === NitroType.Nitro;

  return !hasMore && Object.keys(client.stores.guilds.getState().guilds).length >= MAX_SERVERS;
};
