import type { StoreApi } from 'zustand/vanilla';
import { ChannelType, MessageFlags, MessageType, NotificationLevel, UserFlags } from '@core/constants';
import { isForum, isLocalMessage, isPrivateChannel, isThread } from '@core/lib';
import type { AccountState } from '@core/stores/account';
import type { ChannelsState } from '@core/stores/channels';
import type { CurrentUserState } from '@core/stores/currentUser';
import type { GuildsState } from '@core/stores/guilds';
import type { GuildSettingsState } from '@core/stores/guildSettings';
import type { OwnPresenceState } from '@core/stores/ownPresence';
import { isBlockedOrIgnored, type RelationshipsState } from '@core/stores/relationships';
import type { UsersState } from '@core/stores/users';
import type { UserSettingsState } from '@core/stores/userSettings';
import type { ViewsState } from '@core/stores/views';
import type { Channel, Message } from '@core/types';
import {
  getNotificationLevel,
  getThreadNotificationLevel,
  isMuted,
  isNotifiedOfPosts,
  isOptedIn,
  isOptInActive,
  type MentionRules,
  type UnreadReader,
} from '@core/unreads';
import { getUserSetting } from '@core/userSettings';

interface UsedStores {
  account: StoreApi<AccountState>;
  currentUser: StoreApi<CurrentUserState>;
  channels: StoreApi<ChannelsState>;
  guilds: StoreApi<GuildsState>;
  guildSettings: StoreApi<GuildSettingsState>;
  ownPresence: StoreApi<OwnPresenceState>;
  relationships: StoreApi<RelationshipsState>;
  users: StoreApi<UsersState>;
  userSettings: StoreApi<UserSettingsState>;
  views: StoreApi<ViewsState>;
}

/** What a message should do. Null for nothing. */
export type MessageNotification = 'message' | 'message-in-view' | null;

/** Decides what the user should hear about. */
export const createNotificationRules = (
  {
    account,
    currentUser,
    channels,
    guilds,
    guildSettings,
    ownPresence,
    relationships,
    users,
    userSettings,
    views,
  }: UsedStores,
  { unreads, mentions }: { unreads: UnreadReader; mentions: MentionRules },
) => {
  const getChannel = (id: string | null | undefined): Channel | undefined => {
    return channels.getState().channels[id ?? ''];
  };

  const getGuild = ({ guild_id: guildId }: Channel) => guilds.getState().guilds[guildId ?? ''];
  const getSettings = ({ guild_id: guildId }: Channel) => guildSettings.getState().settings[guildId ?? ''];

  /** They asked for quiet, or can't do anything before something else is done. */
  const isUndisturbed = () => {
    return (
      ownPresence.getState().status === 'dnd' ||
      getUserSetting(userSettings.getState().settings, 'quietMode') ||
      account.getState().requiredAction !== null
    );
  };

  const isInView = (channelId: string) => {
    const { isFocused, openIds } = views.getState();

    return isFocused && openIds.includes(channelId);
  };

  const isUnwanted = (userId: string) => {
    const flags = users.getState().users[userId]?.public_flags ?? 0;

    return Boolean(flags & UserFlags.Spammer) || isBlockedOrIgnored(relationships.getState(), userId);
  };

  /** Places where nobody expects a notification, whatever the settings say. */
  const isQuietPlace = (channel: Channel) => {
    const isLurking = channel.guild_id !== undefined && getGuild(channel)?.joined_at == null;
    const isUnanswered = channel.is_message_request || channel.is_spam;

    return Boolean(channel.managed || isLurking || isUnanswered) || !unreads.canSeeContent(channel);
  };

  /** Muted, without notifications, or not one of the channels that the user picked. */
  const isSilent = (channel: Channel) => {
    if (unreads.isMutedAnywhere(channel)) {
      return true;
    }

    if (isPrivateChannel(channel)) {
      return false;
    }

    const parent = (isThread(channel) ? getChannel(channel.parent_id) : channel) ?? channel;
    const settings = getSettings(channel);
    const level = isThread(channel) ? getThreadNotificationLevel(channel) : undefined;

    return (
      (level ?? getNotificationLevel(parent, settings, getGuild(channel))) === NotificationLevel.Nothing ||
      (isOptInActive(getGuild(channel), settings) && !isOptedIn(parent, settings))
    );
  };

  const isPing = (message: Message, channel: Channel) => {
    if (isPrivateChannel(channel)) {
      return true;
    }

    return (
      mentions.notifiesOnEveryMessage(channel) ||
      // Whoever joined a thread wants to know about all mentions in it.
      mentions.isUserMentioned(message, channel, { ignoresSettings: isThread(channel) })
    );
  };

  return {
    getMessageNotification: (message: Message): MessageNotification => {
      const { type, flags = 0, author } = message;
      const thread = getChannel(message.channel_id);
      const channel = type === MessageType.ThreadStarterMessage ? getChannel(thread?.parent_id) : thread;
      const isOwn = author.id === currentUser.getState().user?.id;

      if (!channel || isLocalMessage(message) || flags & MessageFlags.SuppressNotifications || isUndisturbed()) {
        return null;
      }

      // The result of a poll comes from the one who made it.
      if (isOwn && type !== MessageType.PollResult) {
        return null;
      }

      if (channel.type === ChannelType.GroupDM && type === MessageType.RecipientRemove) {
        return null;
      }

      if (isUnwanted(author.id) || isQuietPlace(channel) || isSilent(channel)) {
        return null;
      }

      if (isInView(channel.id)) {
        return isOwn ? null : 'message-in-view';
      }

      return isPing(message, channel) ? 'message' : null;
    },

    notifiesOfPost: (post: Channel) => {
      const forum = getChannel(post.parent_id);

      if (!forum || !isForum(forum) || isUndisturbed() || isInView(forum.id)) {
        return false;
      }

      const isOwn = post.owner_id === currentUser.getState().user?.id;

      return (
        !isOwn &&
        !isUnwanted(post.owner_id ?? '') &&
        !isQuietPlace(forum) &&
        !unreads.isMutedAnywhere(forum) &&
        isNotifiedOfPosts(forum, getSettings(forum), getGuild(forum))
      );
    },

    /** For what someone did in a channel without writing something, like starting a stage. */
    notifiesOfChannel: (channelId: string, userId?: string | null) => {
      const channel = getChannel(channelId);
      const isOwn = userId === currentUser.getState().user?.id;

      return (
        channel !== undefined &&
        !isOwn &&
        !isUndisturbed() &&
        !isUnwanted(userId ?? '') &&
        !isQuietPlace(channel) &&
        !isSilent(channel)
      );
    },

    notifiesOfGuild: (guildId: string) => !isUndisturbed() && !isMuted(guildSettings.getState().settings[guildId]),
    isUndisturbed,
  };
};

export type NotificationRules = ReturnType<typeof createNotificationRules>;
