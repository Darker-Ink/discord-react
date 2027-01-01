import type { Channel } from '@core/types';

export interface PrivateChannelClientEvents {
  /** Shown before Discord has it. */
  PRIVATE_CHANNEL_CHANGE: { channelId: string; changes: Partial<Channel> };
}
