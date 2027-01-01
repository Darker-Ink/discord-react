import { useClientStore } from './useClientStore';

/** Whether "Mark As Read" would do something for these servers. */
export const useHasUnreads = (guildIds: string[]) => {
  return useClientStore('guildUnreads', ({ unreads }) => {
    return guildIds.some((id) => unreads[id]?.hasUnreadEvents || Object.keys(unreads[id]?.channels ?? {}).length > 0);
  });
};
