import { isPrivateChannel, isThread } from '@core/lib';
import {
  ChannelOverrideFlags,
  GuildSettingsFlags,
  NotificationLevel,
  type Channel,
  type ChannelOverride,
  type Guild,
  type GuildSettings,
} from '@core/types';
import { getOverride } from './muted';

export const getNotificationLevel = (channel: Channel, settings: GuildSettings | undefined, guild: Guild) => {
  const levels = [channel.id, channel.parent_id].map((id) => getOverride(settings, id)?.message_notifications);
  const own = [...levels, settings?.message_notifications];

  return (
    own.find((level) => level !== undefined && level !== NotificationLevel.Inherit) ??
    guild.default_message_notifications
  );
};

const readOverrideFlags = (override: ChannelOverride | undefined) => {
  const flags = override?.flags ?? 0;

  if (flags & ChannelOverrideFlags.UnreadsAllMessages) {
    return true;
  }

  return flags & ChannelOverrideFlags.UnreadsOnlyMentions ? false : undefined;
};

const readGuildFlags = (settings: GuildSettings | undefined) => {
  const flags = settings?.flags ?? 0;

  if (flags & GuildSettingsFlags.UnreadsAllMessages) {
    return true;
  }

  return flags & GuildSettingsFlags.UnreadsOnlyMentions ? false : undefined;
};

/** Whether every message makes the channel unread, or only mentions do. */
export const isUnreadOnEveryMessage = (channel: Channel, settings: GuildSettings | undefined, guild: Guild) => {
  if (isPrivateChannel(channel) || isThread(channel)) {
    return true;
  }

  return (
    readOverrideFlags(getOverride(settings, channel.id)) ??
    readOverrideFlags(getOverride(settings, channel.parent_id)) ??
    readGuildFlags(settings) ??
    getNotificationLevel(channel, settings, guild) === NotificationLevel.AllMessages
  );
};
