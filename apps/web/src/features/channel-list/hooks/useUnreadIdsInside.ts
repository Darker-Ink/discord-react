import { useClientStore } from '@/shared/hooks/useClientStore';
import { useUnreadChannelIds } from '@/shared/hooks/useUnreadChannelIds';

/** What "Mark As Read" is for on a category or channel: the channel, what's in it and the threads of those. */
export const useUnreadIdsInside = (guildId: string, insideId: string) => {
  const unreadIds = useUnreadChannelIds(guildId);

  return useClientStore('channels', ({ channels }) => {
    return unreadIds.filter((id) => {
      const parentId = channels[id]?.parent_id ?? '';

      return [id, parentId, channels[parentId]?.parent_id].includes(insideId);
    });
  });
};
