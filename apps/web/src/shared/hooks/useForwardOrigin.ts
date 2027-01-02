import type { Message } from '@discord/core';
import { useEffect } from 'react';
import { useStore } from 'zustand';
import { basicGuilds, loadBasicGuild } from '@/shared/lib/basicGuilds';
import { useClientStore } from './useClientStore';

/** Loads the server that a message was forwarded from, when the user isn't in it. */
export const useForwardOrigin = (message: Message) => {
  const reference = message.message_snapshots?.length ? message.message_reference : undefined;
  const guildId = reference?.guild_id ?? '';
  const isKnown = useClientStore('guilds', ({ guilds }) => guildId in guilds);
  const isMissing = guildId !== '' && !isKnown;

  useEffect(() => {
    if (isMissing) {
      void loadBasicGuild(guildId);
    }
  }, [guildId, isMissing]);

  return useStore(basicGuilds, (guilds) => guilds[guildId]);
};
