import { NitroType } from '@discord/core';
import { UserFlags } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';

const MAX_SERVERS = 100;
const MAX_SERVERS_NITRO = 200;

/** Nitro and people who work at Discord get more servers. */
export const getServerLimit = () => {
  const { user } = client.stores.currentUser.getState();
  const isStaff = ((user?.flags ?? 0) & UserFlags.Staff) !== 0;

  return isStaff || user?.premium_type === NitroType.Nitro ? MAX_SERVERS_NITRO : MAX_SERVERS;
};

/** Only asked about without Nitro, the others find out from Discord. */
export const hasReachedServerLimit = () => {
  return getServerLimit() === MAX_SERVERS && Object.keys(client.stores.guilds.getState().guilds).length >= MAX_SERVERS;
};
