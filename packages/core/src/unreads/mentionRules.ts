import type { StoreApi } from 'zustand/vanilla';
import { DIRECT_MESSAGES, MessageType, NotificationFlags, NotificationLevel } from '@core/constants';
import { isPrivateChannel, isThread, isVocal } from '@core/lib';
import type { PermissionReader } from '@core/permissions';
import type { ChannelsState } from '@core/stores/channels';
import type { GuildsState } from '@core/stores/guilds';
import type { GuildSettingsState } from '@core/stores/guildSettings';
import { isBlockedOrIgnored, type RelationshipsState } from '@core/stores/relationships';
import type { Channel, Message } from '@core/types';
import { getIgnoredMentions, isMentioned } from './isMentioned';
import { getNotificationLevel, getThreadNotificationLevel } from './notificationLevel';
import type { UnreadReader } from './unreadReader';

interface UsedStores {
  channels: StoreApi<ChannelsState>;
  guilds: StoreApi<GuildsState>;
  guildSettings: StoreApi<GuildSettingsState>;
  relationships: StoreApi<RelationshipsState>;
}

/** `quiet` adds to the number of a channel without being a mention. */
export type MentionKind = 'mention' | 'quiet' | null;

/** Decides which messages of others add to the number of their channel. */
export const createMentionRules = (
  { channels, guilds, guildSettings, relationships }: UsedStores,
  { permissions, unreads }: { permissions: PermissionReader; unreads: UnreadReader },
) => {
  const getSettings = ({ guild_id: guildId }: Channel) => {
    return guildSettings.getState().settings[guildId ?? DIRECT_MESSAGES];
  };

  /** `ignoresSettings` is for what counts although the server's settings say that @everyone or roles don't. */
  const isUserMentioned = (message: Message, channel: Channel, { ignoresSettings = false } = {}) => {
    const { userId, member } = permissions.getViewer(channel.guild_id ?? '');

    return isMentioned(message, { userId, member, ...(!ignoresSettings && getIgnoredMentions(getSettings(channel))) });
  };

  const notifiesOnEveryMessage = (channel: Channel) => {
    const guild = guilds.getState().guilds[channel.guild_id ?? ''];

    if (isVocal(channel) || unreads.isMutedAnywhere(channel)) {
      return false;
    }

    const parent = isThread(channel) ? channels.getState().channels[channel.parent_id ?? ''] : channel;
    const ownLevel = isThread(channel) ? getThreadNotificationLevel(channel) : undefined;

    return (
      (ownLevel ?? (parent && getNotificationLevel(parent, getSettings(parent), guild))) ===
      NotificationLevel.AllMessages
    );
  };

  return {
    isUserMentioned,
    notifiesOnEveryMessage,

    getMentionKind: (message: Message): MentionKind => {
      const channel = channels.getState().channels[message.channel_id];

      if (!channel || isBlockedOrIgnored(relationships.getState(), message.author.id)) {
        return null;
      }

      // Someone leaving isn't news.
      if (isPrivateChannel(channel) && message.type === MessageType.RecipientRemove) {
        return null;
      }

      if (isUserMentioned(message, channel) || (isPrivateChannel(channel) && !unreads.isMutedAnywhere(channel))) {
        return 'mention';
      }

      const countsAll = guildSettings.getState().accountFlags & NotificationFlags.MentionOnAllMessages;

      return countsAll && !isPrivateChannel(channel) && notifiesOnEveryMessage(channel) ? 'quiet' : null;
    },
  };
};

export type MentionRules = ReturnType<typeof createMentionRules>;
