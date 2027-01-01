import type { Channel, Guild } from '@discord/core';
import { createContext, use } from 'react';

interface OpenChannel {
  channel: Channel;
  guild: Guild;

  /** The category of a channel, or the channel of a thread. */
  parent: Channel | undefined;
}

export const OpenChannelContext = createContext<OpenChannel | null>(null);

OpenChannelContext.displayName = 'OpenChannelContext';

/** The channel whose settings are open. */
export const useOpenChannel = () => {
  const open = use(OpenChannelContext);

  if (!open) {
    throw new Error('useOpenChannel is only for the pages of the channel settings');
  }

  return open;
};
