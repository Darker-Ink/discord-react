import type { Channel } from '@discord-react/core';
import { openThread } from '@/features/threads';
import { client } from '@/shared/lib/client';

/** Next to the forum, or in place of it with shift. */
export const openPost = (post: Channel, { shiftKey = false }: { shiftKey?: boolean } = {}) => {
  openThread(post, { isFullView: shiftKey });
};

export const openCreatedPost = (postId: string) => {
  const post = client.stores.channels.getState().channels[postId];

  if (post) {
    openPost(post);
  }
};
