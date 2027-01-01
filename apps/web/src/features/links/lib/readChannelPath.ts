import { SERVER_GUIDE_PAGE } from '@/features/server-guide/lib/guidePage';
import { DIRECT_MESSAGES } from '@/shared/lib/routes';

/** Where in the app a link leads to. */
export interface ChannelTarget {
  /** `DIRECT_MESSAGES` or null for conversations. */
  guildId: string | null;

  channelId?: string | null;

  /** Shown next to the channel. */
  threadId?: string;

  messageId?: string | null;
}

const PLACE = String.raw`/channels/(\d+|${DIRECT_MESSAGES})`;
const THREAD_PATH = new RegExp(String.raw`^${PLACE}/(\d+)/threads/(\d+)(?:/(\d+))?`);
const CHANNEL_PATH = new RegExp(String.raw`^${PLACE}(?:/(\d+|${SERVER_GUIDE_PAGE}))?(?:/(\d+))?`);

/** Reads the path of a link to a server, channel, thread, post or message. */
export const readChannelPath = (path: string): ChannelTarget | null => {
  const thread = path.match(THREAD_PATH);

  if (thread) {
    const [, guildId = '', channelId, threadId, messageId] = thread;

    return { guildId, channelId, threadId, messageId };
  }

  const channel = path.match(CHANNEL_PATH);

  if (!channel) {
    return null;
  }

  const [, guildId = '', channelId, messageId] = channel;

  return { guildId, channelId, messageId };
};
