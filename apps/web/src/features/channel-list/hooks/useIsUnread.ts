import { isActiveThread, isCategory, isForum, isMuted, isThread, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { useUnreadChannelIds } from '@/shared/hooks/useUnreadChannelIds';
import { client } from '@/shared/lib/client';

/** Whether "Mark As Read" does something for a channel, category or thread. */
export const useIsUnread = (channel: Channel) => {
  const { id, guild_id: guildId = '' } = channel;
  const unreadIds = useUnreadChannelIds(guildId);
  const isPost = useIsPost(channel);

  const isForumUnread = useClientStore('readStates', () => isForum(channel) && client.forums.countUnreadPosts(id) > 0);

  // Posts are also unread for people who didn't join them.
  const isPostUnread = useClientStore('readStates', ({ readStates }) => {
    return isPost && isActiveThread(channel) && client.unreads.hasNewMessages(channel, readStates.get(id));
  });

  const isCategoryUnread = useClientStore('channels', ({ channels }) => {
    return (
      isCategory(channel) &&
      unreadIds.some((unreadId) => {
        const unread = channels[unreadId];

        if (!unread || !isThread(unread)) {
          return unread?.parent_id === id;
        }

        return !isMuted(unread.member) && channels[unread.parent_id ?? '']?.parent_id === id;
      })
    );
  });

  return isForum(channel) ? isForumUnread : isPostUnread || isCategoryUnread || unreadIds.includes(id);
};
