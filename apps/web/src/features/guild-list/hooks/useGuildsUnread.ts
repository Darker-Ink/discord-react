import type { GuildUnreadsState } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

const sumUp = ({ unreads }: GuildUnreadsState, guildIds: string[]) => {
  const states = guildIds.flatMap((id) => unreads[id] ?? []);
  const mentioned = states.filter(({ mentionCount }) => mentionCount > 0);

  return {
    isUnread: states.some(({ isUnread }) => isUnread),
    mentionCount: mentioned.reduce((sum, { mentionCount }) => sum + mentionCount, 0),
    isLowImportance: mentioned.length > 0 && mentioned.every(({ isLowImportance }) => isLowImportance),
  };
};

/** The unreads of a server, or of all servers in a folder together. */
export const useGuildsUnread = (guildIds: string[]) =>
  useClientStore('guildUnreads', (state) => sumUp(state, guildIds));
