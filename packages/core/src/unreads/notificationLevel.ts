import { ChannelOverrideFlags, GuildSettingsFlags, NotificationLevel } from '@core/constants';
import { isPrivateChannel, isThread } from '@core/lib';
import type { Channel, ChannelOverride, Guild, GuildSettings } from '@core/types';
import { getOverride } from './muted';

const isSet = (level: number | undefined) => level !== undefined && level !== NotificationLevel.Inherit;

/** What a channel does when it has no level of its own. */
export const getInheritedNotificationLevel = (
  { parent_id: parentId }: Channel,
  settings: GuildSettings | undefined,
  guild: Guild,
) => {
  const levels = [getOverride(settings, parentId)?.message_notifications, settings?.message_notifications];

  return levels.find(isSet) ?? guild.default_message_notifications;
};

export const getNotificationLevel = (channel: Channel, settings: GuildSettings | undefined, guild: Guild) => {
  const own = getOverride(settings, channel.id)?.message_notifications;

  return own !== undefined && isSet(own) ? own : getInheritedNotificationLevel(channel, settings, guild);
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
