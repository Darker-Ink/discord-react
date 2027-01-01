import type { MessageResolvers } from 'discord-mana';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { missingNames } from '@/shared/lib/missingNames';
import { createResolvers } from '@/shared/lib/resolvers';
import { useGuild } from './useEntities';

/**
 * For everything with markdown or mentions in it: pass it to a `Message`, a `ChannelTextArea` or a
 * `MessageResolversContext`.
 *
 * It's a new object when a mention can look different: when the server changes, and when a name arrives that was missing
 * before. Following every user and member would render everything again for each new one.
 */
export const useResolvers = (guildId: string | null | undefined): MessageResolvers => {
  const guild = useGuild(guildId);
  const arrivals = useStore(missingNames);

  return useMemo(
    () => createResolvers(guildId ?? null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the others are only reasons to look everything up again.
    [guildId, guild, arrivals],
  );
};
