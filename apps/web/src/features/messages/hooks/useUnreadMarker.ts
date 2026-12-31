import { getLastReadId, hasNewMessages } from '@discord-react/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { client } from '@/shared/lib/client';

/** The last message the user read, or null when there's nothing new after it. */
const getReadPosition = (channelId: string) => {
  const { channels, guilds, readStates } = client.stores;
  const channel = channels.getState().channels[channelId];
  const guild = guilds.getState().guilds[channel?.guild_id ?? ''];
  const readState = readStates.getState().readStates[channelId];

  if (!channel || !hasNewMessages(channel, readState, guild)) {
    return null;
  }

  return guild ? getLastReadId(readState, guild) : (readState?.lastMessageId ?? null);
};

/**
 * Where the red line goes: after the last message that was read when the channel was opened. It stays there while the
 * new ones get read, and moves when messages arrive that the user doesn't see.
 */
export const useUnreadMarker = (channelId: string, isReading: boolean) => {
  const [markerId, setMarkerId] = useState(() => getReadPosition(channelId));
  const isReadingRef = useRef(isReading);

  useEffect(() => {
    isReadingRef.current = isReading;
  });

  useEffect(() => {
    const isViewer = (userId: string) => userId === client.stores.currentUser.getState().user?.id;

    const stops = [
      client.subscribe('MESSAGE_CREATE', (message) => {
        if (message.channel_id !== channelId) {
          return;
        }

        if (isViewer(message.author.id)) {
          setMarkerId(null);
        } else if (!isReadingRef.current) {
          setMarkerId(getReadPosition(channelId));
        }
      }),

      // It doesn't have to arrive for that.
      client.subscribe('MESSAGE_SEND_START', ({ channel_id: id }) => {
        if (id === channelId) {
          setMarkerId(null);
        }
      }),

      client.subscribe('MESSAGE_ACK', ({ channel_id: id, message_id: messageId, manual }) => {
        if (id === channelId && manual) {
          setMarkerId(messageId);
        }
      }),

      client.subscribe('READY', () => setMarkerId((current) => getReadPosition(channelId) ?? current)),
    ];

    return () => stops.forEach((stop) => stop());
  }, [channelId]);

  const clearMarker = useCallback(() => setMarkerId(null), []);

  return { markerId, clearMarker };
};
