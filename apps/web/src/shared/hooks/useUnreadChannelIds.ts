import { useClientStore } from './useClientStore';

/** The channels and joined threads of servers that have something new. */
export const useUnreadChannelIds = (...guildIds: string[]): string[] => {
  return useClientStore('guildUnreads', ({ unreads }) =>
    guildIds.flatMap((id) => Object.keys(unreads[id]?.channels ?? {})),
  );
};
