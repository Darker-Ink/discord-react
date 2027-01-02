import type { ChannelPins } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const NO_PINS: ChannelPins = { items: [], hasMore: false, status: 'loading' };

/** The pinned messages of a channel, newest first. They stay for the next time, and follow what others pin. */
export const usePins = (channelId: string) => {
  const pins = useClientStore('pins', (state) => state.pins[channelId] ?? NO_PINS);

  useEffect(() => void client.messages.loadPins(channelId), [channelId]);

  return pins;
};
