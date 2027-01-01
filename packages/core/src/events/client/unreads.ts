import type { RawChannel } from '@core/gateway/normalize';
import type { Message, ThreadMember } from '@core/types';

export interface ChannelRead {
  channelId: string;
  messageId: string;

  /** When the user looked at the channel, see `getDaysSinceEpoch`. */
  lastViewed?: number;

  /** They only saw the messages, so the line for new ones stays until they leave. */
  keepsMarker?: boolean;
}

export interface ThreadsLoaded {
  guildId: string;
  threads: RawChannel[];

  /** The user's own, for the threads that they're in. */
  members?: ThreadMember[];

  /** Forums only. */
  firstMessages?: Message[];

  mostRecentMessages?: (Message | null)[];
}

export interface UnreadClientEvents {
  /** The user looks at the app. Report it, or everything counts as unseen. */
  WINDOW_FOCUS_CHANGE: { isFocused: boolean };

  /** The messages of a channel are on the screen now, or not anymore. */
  CHANNEL_OPEN: { channelId: string };

  CHANNEL_CLOSE: { channelId: string };

  /** Read up to these messages, in this client. For other clients it's `MESSAGE_ACK`. */
  CHANNELS_READ: { reads: ChannelRead[] };

  /** Discord doesn't have to keep these anymore. */
  READ_STATES_DELETE: { channelIds: string[] };

  /** Threads that were searched for. They aren't always active. */
  THREADS_LOADED: ThreadsLoaded;
}
