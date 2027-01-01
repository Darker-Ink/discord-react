import type {
  AppNotification,
  Channel,
  Guild,
  Message,
  SavedMessage,
  ScheduledEvent,
  StageInstance,
} from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { getGuildIconURL } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { openEvents } from '@/features/events';
import type { NotificationContent } from '@/features/notifications/lib/types';
import { openThread } from '@/features/threads';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getChannelName } from '@/shared/lib/channelNames';
import { client } from '@/shared/lib/client';
import { getChannel, getGuild } from '@/shared/lib/guildData';
import { getChannelPath } from '@/shared/lib/routes';
import { getName } from './getName';
import { getMessageBody } from './messageBody';
import { getMessageTitle } from './messageTitle';

const ICON_SIZE = 128;

const getUser = (userId: string | null | undefined) => client.stores.users.getState().users[userId ?? ''];

const getIcon = (guild: Guild) => getGuildIconURL({ ...guild, size: ICON_SIZE }) ?? undefined;

const openChannel = ({ id, guild_id: guildId }: Channel, messageId?: string) => {
  navigate(getChannelPath(guildId, id, messageId));
};

const describeMessage = (message: Message, channel: Channel): NotificationContent | null => {
  const body = getMessageBody(message, channel);

  return body === null
    ? null
    : {
        title: getMessageTitle(message, channel),
        body,
        icon: getAvatarURL(message.author, channel.guild_id, { size: ICON_SIZE }),
        isAvatar: true,
        tag: message.id,
        onClick: () => openChannel(channel),
      };
};

const describePost = (post: Channel): NotificationContent | null => {
  const forum = getChannel(post.parent_id);
  const guild = getGuild(post.guild_id);
  const author = getUser(post.owner_id);

  if (!forum || !guild || !author) {
    return null;
  }

  return {
    title: intl.formatToPlainString(t.FORUM_CHANNEL_THREAD_CREATED_PUSH_TITLE_MOBILE, {
      guildName: guild.name,
      channelName: getChannelName(forum),
    }),

    body: intl.formatToPlainString(t.FORUM_CHANNEL_THREAD_CREATED_PUSH_BODY_MOBILE, {
      channelName: getChannelName(post),
      userUsername: getName(author, post),
    }),

    icon: getAvatarURL(author, null, { size: ICON_SIZE }),
    isAvatar: true,
    onClick: () => openThread(post),
  };
};

const describeStage = ({ topic, host_id: hostId }: StageInstance, channel: Channel): NotificationContent | null => {
  const guild = getGuild(channel.guild_id);
  const host = getUser(hostId);

  if (!guild || !host) {
    return null;
  }

  return {
    title: intl.formatToPlainString(t.STAGE_START_PUSH_NOTIFICATION_TITLE, { guildName: guild.name }),
    body: intl.formatToPlainString(t.STAGE_START_PUSH_NOTIFICATION_BODY, { username: getName(host, channel), topic }),
    icon: getIcon(guild),
    onClick: () => openChannel(channel),
  };
};

const describeSpeakInvite = ({ topic }: StageInstance, channel: Channel): NotificationContent | null => {
  const guild = getGuild(channel.guild_id);
  const channelName = getChannelName(channel);

  if (!guild) {
    return null;
  }

  return {
    title: channelName,
    body: intl.formatToPlainString(t.STAGE_SPEAK_INVITE_PUSH_NOTIFICATION, { channelName, channelTopic: topic }),
    icon: getIcon(guild),
    onClick: () => openChannel(channel),
  };
};

const describeEvent = (event: ScheduledEvent): NotificationContent | null => {
  const { name: topic, guild_id: guildId, creator_id: creatorId } = event;
  const guild = getGuild(guildId);
  const channel = getChannel(event.channel_id);
  const host = getUser(creatorId);

  if (!guild) {
    return null;
  }

  return {
    title: intl.formatToPlainString(t.GUILD_SCHEDULED_EVENT_STAGE_START_TITLE, { guildName: guild.name }),
    body:
      channel && host
        ? intl.formatToPlainString(t.GUILD_SCHEDULED_EVENT_STAGE_START_BODY, {
            topic,
            username: getName(host, channel),
          })
        : intl.formatToPlainString(t.GUILD_SCHEDULED_EVENT_EXTERNAL_START_BODY, { topic }),
    icon: getIcon(guild),

    onClick: () => {
      if (channel) {
        openChannel(channel);
      } else {
        navigate(getChannelPath(guildId));
        openEvents(guildId);
      }
    },
  };
};

const describeReminder = ({ message }: SavedMessage, channel: Channel): NotificationContent | null => {
  const content = message && describeMessage(message, channel);

  return (
    content && {
      ...content,
      title: intl.string(t.MESSAGE_REMINDER_DESKTOP_NOTIFICATION_TITLE),
      tag: undefined,
      onClick: () => openChannel(channel, message.id),
    }
  );
};

/** Null when something that it's about isn't there anymore. */
export const getContent = (notification: AppNotification): NotificationContent | null => {
  if (notification.type === 'event-start') {
    return describeEvent(notification.event);
  }

  const channel = getChannel(notification.channelId);

  if (!channel) {
    return null;
  }

  switch (notification.type) {
    case 'message':
      return describeMessage(notification.message, channel);

    case 'post':
      return describePost(channel);

    case 'stage-start':
      return describeStage(notification.stage, channel);

    case 'speak-invite':
      return describeSpeakInvite(notification.stage, channel);

    case 'reminder':
      return describeReminder(notification.savedMessage, channel);

    default:
      return null;
  }
};
