import { ChannelFlags, MINUTE } from '@core/constants';
import type { Channel } from '@core/types';
import { hasChannelFlag } from './channelTypes';
import { getSnowflakeTime } from './snowflake';

/** In minutes, when the channel has no default. */
const DEFAULT_AUTO_ARCHIVE = 3 * 24 * 60;

const toTime = (timestamp: string | null | undefined) => (timestamp ? Date.parse(timestamp) : 0);

/** At the top of its forum. */
export const isPinnedPost = (post: Channel) => hasChannelFlag(post, ChannelFlags.Pinned);

/** In minutes. */
export const getDefaultAutoArchive = (channel: Channel) => {
  return channel.default_auto_archive_duration ?? DEFAULT_AUTO_ARCHIVE;
};

/** When a thread archives by itself, if nothing happens in it. Discord can take longer. */
export const getAutoArchiveTime = (thread: Channel, latestId: string | null | undefined) => {
  const { id, thread_metadata: metadata, last_non_message_activity_timestamp: lastActivity } = thread;

  const activity = Math.max(
    getSnowflakeTime(latestId ?? id),
    toTime(metadata?.archive_timestamp),
    toTime(lastActivity),
  );

  return activity + (metadata?.auto_archive_duration ?? DEFAULT_AUTO_ARCHIVE) * MINUTE;
};
