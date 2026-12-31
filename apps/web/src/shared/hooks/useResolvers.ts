import type { MessageResolvers } from 'discord-mana';
import { useMemo } from 'react';
import { createResolvers } from '@/shared/lib/resolvers';
import { useClientStore } from './useClientStore';
import { useGuild } from './useEntities';

/**
 * For everything with markdown or mentions in it: pass it to a `Message`, a `ChannelTextArea` or a
 * `MessageResolversContext`.
 *
 * It's a new object when a mention can look different. Watching every user and member would render all messages again
 * for every new one, so only their number counts: that's when a name that was missing arrives.
 */
export const useResolvers = (guildId: string | null | undefined): MessageResolvers => {
  const guild = useGuild(guildId);
  const channelCount = useClientStore('channels', ({ channels }) => Object.keys(channels).length);
  const userCount = useClientStore('users', ({ users }) => Object.keys(users).length);
  const memberCount = useClientStore('members', ({ members }) => Object.keys(members[guildId ?? ''] ?? {}).length);

  return useMemo(
    () => createResolvers(guildId ?? null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the others are only reasons to look everything up again.
    [guildId, guild, channelCount, userCount, memberCount],
  );
};
