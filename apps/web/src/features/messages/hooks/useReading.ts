import { useCallback, useEffect, useState } from 'react';
import { useWindowFocus } from '@/shared/hooks/useWindowFocus';
import { client } from '@/shared/lib/client';

interface ReadingOptions {
  channelId: string;

  /** The newest message, for reading it when it arrives. */
  lastMessageId: string | null | undefined;

  /** The newest message is loaded and in view. */
  isAtEnd: boolean;
}

/** Marks the channel as read while the user looks at the newest message. */
export const useReading = ({ channelId, lastMessageId, isAtEnd }: ReadingOptions) => {
  const isFocused = useWindowFocus();
  const [isKeptUnread, setIsKeptUnread] = useState(false);
  const isReading = isFocused && isAtEnd && !isKeptUnread;

  useEffect(() => {
    if (isReading) {
      void client.channels.markRead(channelId);
    }
  }, [isReading, channelId, lastMessageId]);

  // Here or on another device, it means that the user wants to come back to it.
  useEffect(() => {
    return client.subscribe('MESSAGE_ACK', ({ channel_id: id, manual }) => {
      if (id === channelId && manual) {
        setIsKeptUnread(true);
      }
    });
  }, [channelId]);

  const markRead = useCallback(() => {
    setIsKeptUnread(false);
    void client.channels.markRead(channelId);
  }, [channelId]);

  return { isReading, markRead };
};
