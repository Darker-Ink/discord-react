import type { GuildUnreadsState } from '@discord-react/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

const sumUp = ({ unreads }: GuildUnreadsState, guildIds: string[]) => {
  const states = guildIds.flatMap((id) => unreads[id] ?? []);

  return {
    isUnread: states.some(({ isUnread }) => isUnread),
    mentionCount: states.reduce((sum, { mentionCount }) => sum + mentionCount, 0),
  };
};

/** The unreads of a server, or of all servers in a folder together. */
export const useGuildsUnread = (guildIds: string[]) =>
  useClientStore('guildUnreads', (state) => sumUp(state, guildIds));
