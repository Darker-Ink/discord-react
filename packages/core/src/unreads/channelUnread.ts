import { createSnowflake, isNewer, isPrivateChannel, isVocal } from '@core/lib';
import type { ReadState } from '@core/stores/readStates';
import type { Channel, Guild, GuildSettings } from '@core/types';
import { isChannelMuted, isMuted } from './muted';
import { isUnreadOnEveryMessage } from './notificationLevel';

export interface ChannelUnreadState {
  isUnread: boolean;
  mentionCount: number;
  isMuted: boolean;
}

export type GuildUnreadState = Omit<ChannelUnreadState, 'isMuted'>;

/** Channels that were never opened count as read up to when the user joined the server. */
const getLastReadId = (readState: ReadState | undefined, guild: Guild) => {
  return readState?.lastMessageId ?? createSnowflake(Date.parse(guild.joined_at));
};

/** Whether there are messages after the last read one. Mutes don't matter here. */
export const hasNewMessages = (channel: Channel, readState: ReadState | undefined, guild: Guild | undefined) => {
  if (isPrivateChannel(channel) || !guild) {
    return Boolean(readState) && isNewer(channel.last_message_id, readState?.lastMessageId);
  }

  return isNewer(channel.last_message_id, getLastReadId(readState, guild));
};

/** What the channel list shows for a server channel. */
export const getChannelUnread = (
  channel: Channel,
  readState: ReadState | undefined,
  settings: GuildSettings | undefined,
  guild: Guild,
): ChannelUnreadState => ({
  isUnread:
    !isVocal(channel) && isUnreadOnEveryMessage(channel, settings, guild) && hasNewMessages(channel, readState, guild),
  mentionCount: readState?.mentionCount ?? 0,
  isMuted: isChannelMuted(channel, settings),
});

/** What the server list shows for a server. `channels` are the ones the user can see. */
export const getGuildUnread = (
  channels: Channel[],
  readStates: Record<string, ReadState>,
  settings: GuildSettings | undefined,
  guild: Guild,
): GuildUnreadState => {
  const isGuildMuted = isMuted(settings);
  const states = channels.map((channel) => getChannelUnread(channel, readStates[channel.id], settings, guild));

  return {
    isUnread: !isGuildMuted && states.some((state) => state.isUnread && !state.isMuted),
    mentionCount: states.reduce((sum, { mentionCount }) => sum + mentionCount, 0),
  };
};
