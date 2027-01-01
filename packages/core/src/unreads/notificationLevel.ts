import {
  ChannelOverrideFlags,
  GuildSettingsFlags,
  NotificationFlags,
  NotificationLevel,
  ThreadMemberFlags,
} from '@core/constants';
import { isPrivateChannel, isThread } from '@core/lib';
import type { Channel, Guild, GuildSettings } from '@core/types';
import { getOverride } from './muted';

const isSet = (level: number | undefined) => level !== undefined && level !== NotificationLevel.Inherit;

/** What a channel does when it has no level of its own. */
export const getInheritedNotificationLevel = (
  { parent_id: parentId }: Channel,
  settings: GuildSettings | undefined,
  guild: Guild | undefined,
) => {
  const levels = [getOverride(settings, parentId)?.message_notifications, settings?.message_notifications];

  return levels.find(isSet) ?? guild?.default_message_notifications ?? NotificationLevel.AllMessages;
};

export const getNotificationLevel = (
  channel: Channel,
  settings: GuildSettings | undefined,
  guild: Guild | undefined,
) => {
  const own = getOverride(settings, channel.id)?.message_notifications;

  return own !== undefined && isSet(own) ? own : getInheritedNotificationLevel(channel, settings, guild);
};

/** What the user picked for a thread. Undefined when it does what its channel does. */
export const getThreadNotificationLevel = ({ member }: Channel): number | undefined => {
  const flags = member?.flags ?? 0;

  if (!member || flags & ThreadMemberFlags.Nothing) {
    return NotificationLevel.Nothing;
  }

  if (flags & ThreadMemberFlags.AllMessages) {
    return NotificationLevel.AllMessages;
  }

  return flags & ThreadMemberFlags.OnlyMentions ? NotificationLevel.OnlyMentions : undefined;
};

/** Undefined when neither is chosen. */
const readFlags = (flags: number | undefined, { on, off }: { on: number; off: number }) => {
  if ((flags ?? 0) & on) {
    return true;
  }

  return (flags ?? 0) & off ? false : undefined;
};

const OVERRIDE_UNREADS = { on: ChannelOverrideFlags.UnreadsAllMessages, off: ChannelOverrideFlags.UnreadsOnlyMentions };
const GUILD_UNREADS = { on: GuildSettingsFlags.UnreadsAllMessages, off: GuildSettingsFlags.UnreadsOnlyMentions };
const NEW_POSTS = { on: ChannelOverrideFlags.NewPostsOn, off: ChannelOverrideFlags.NewPostsOff };

/** Whether every message makes the channel unread, or only mentions do. `accountFlags` are `NotificationFlags`. */
export const isUnreadOnEveryMessage = (
  channel: Channel,
  settings: GuildSettings | undefined,
  guild: Guild | undefined,
  accountFlags: number,
) => {
  if (!(accountFlags & NotificationFlags.UseNewNotifications) || isPrivateChannel(channel) || isThread(channel)) {
    return true;
  }

  return (
    readFlags(getOverride(settings, channel.id)?.flags, OVERRIDE_UNREADS) ??
    readFlags(getOverride(settings, channel.parent_id)?.flags, OVERRIDE_UNREADS) ??
    readFlags(settings?.flags, GUILD_UNREADS) ??
    getNotificationLevel(channel, settings, guild) === NotificationLevel.AllMessages
  );
};

/** Whether new posts in a forum notify. */
export const isNotifiedOfPosts = (forum: Channel, settings: GuildSettings | undefined, guild: Guild | undefined) => {
  return (
    readFlags(getOverride(settings, forum.id)?.flags, NEW_POSTS) ??
    getNotificationLevel(forum, settings, guild) === NotificationLevel.AllMessages
  );
};
