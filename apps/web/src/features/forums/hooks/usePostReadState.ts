import type { Channel } from '@discord-react/core';
import type { ForumPostReadState } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** What the user didn't read of a post. */
export const usePostReadState = (post: Channel): ForumPostReadState => {
  return useClientStore('readStates', ({ readStates }): ForumPostReadState => {
    const readState = readStates.get(post.id);
    const isNew = client.forums.isNewPost(post);
    const hasNewMessages = client.unreads.hasNewMessages(post, readState);

    return {
      isNew,
      hasUnreads: isNew || hasNewMessages,
      unreadCount: readState?.lastReadId && hasNewMessages ? (readState.unreadCount ?? 0) : null,
    };
  });
};
