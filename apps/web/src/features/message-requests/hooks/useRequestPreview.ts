import { isBlocked, isBlockedOrIgnored, type Message } from '@discord-react/core';
import { useEffect, useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

export interface RequestPreview {
  /** Null when it was deleted, missing until it's loaded. */
  message: Message | null | undefined;

  hasFailed: boolean;
  isBlocked: boolean;
  isIgnored: boolean;
}

/** The message that someone wrote, for the list. */
export const useRequestPreview = (channelId: string, authorId: string): RequestPreview => {
  const [hasFailed, setHasFailed] = useState(false);
  const message = useClientStore('messagePreviews', ({ latest }) => latest[channelId]);
  const isAuthorBlocked = useClientStore('relationships', (state) => isBlocked(state, authorId));
  const isAuthorIgnored = useClientStore('relationships', (state) => isBlockedOrIgnored(state, authorId));

  useEffect(() => {
    client.privateChannels.loadRequestPreview(channelId).catch(() => setHasFailed(true));
  }, [channelId]);

  return { message, hasFailed, isBlocked: isAuthorBlocked, isIgnored: isAuthorIgnored && !isAuthorBlocked };
};
