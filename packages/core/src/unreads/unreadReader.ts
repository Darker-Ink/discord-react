import type { StoreApi } from 'zustand/vanilla';
import { ChannelFlags, DAY, DIRECT_MESSAGES, SECOND } from '@core/constants';
import {
  getSnowflakeTime,
  hasChannelFlag,
  isActiveThread,
  isCategory,
  isForum,
  isHiddenChannel,
  isNewer,
  isPrivateChannel,
  isThread,
  isVocal,
  getSnowflakeAt,
} from '@core/lib';
import type { PermissionReader } from '@core/permissions';
import type { ChannelsState } from '@core/stores/channels';
import type { CurrentUserState } from '@core/stores/currentUser';
import type { GuildsState } from '@core/stores/guilds';
import type { GuildSettingsState } from '@core/stores/guildSettings';
import type { IdleState } from '@core/stores/idle';
import type { History } from '@core/stores/messages';
import type { UserSettingsState } from '@core/stores/userSettings';
import type { ViewsState } from '@core/stores/views';
import type { Channel, ChannelUnread, FeatureReadState, Guild, ReadState } from '@core/types';
import { isNsfwChannel } from './isNsfw';
import { isLowImportance } from './lowImportance';
import { isChannelMuted, isMuted } from './muted';
import { isUnreadOnEveryMessage } from './notificationLevel';
import { isOptedIn, isOptInActive } from './optIn';

/** When the user picks their channels, ones where nothing was written for longer are quiet. */
const QUIET_AFTER = 7 * DAY;

/** And ones that they didn't pick only count this long after they were there. */
const RECENT_VISIT = 3 * DAY;

/** What was written just before joining a thread is often why someone joined. */
const JOIN_LEEWAY = 5 * SECOND;

/** For someone who only looks around, nothing is new. */
const getGuildJoinTime = ({ joined_at: joinedAt }: Guild) => (joinedAt ? Date.parse(joinedAt) : Date.now());

interface UsedStores {
  currentUser: StoreApi<CurrentUserState>;
  guilds: StoreApi<GuildsState>;
  channels: StoreApi<ChannelsState>;
  guildSettings: StoreApi<GuildSettingsState>;
  userSettings: StoreApi<UserSettingsState>;
  views: StoreApi<ViewsState>;
  idle: StoreApi<IdleState>;
}

export type UnreadReader = ReturnType<typeof createUnreadReader>;

const NOTHING_UNREAD: ChannelUnread = {
  hasNewMessages: false,
  isUnread: false,
  isUnreadInGuild: false,
  mentionCount: 0,
  isLowImportance: false,
};

/** Knows the rules for what's unread. It answers from what's in the stores when it's asked. */
export const createUnreadReader = (
  { currentUser, guilds, channels, guildSettings, userSettings, views, idle }: UsedStores,
  permissions: PermissionReader,
) => {
  const getGuild = ({ guild_id: guildId }: Channel) => guilds.getState().guilds[guildId ?? ''];

  const getSettings = ({ guild_id: guildId }: Channel) => {
    return guildSettings.getState().settings[guildId ?? DIRECT_MESSAGES];
  };

  const getParent = ({ parent_id: parentId }: Channel): Channel | undefined => {
    return channels.getState().channels[parentId ?? ''];
  };

  const getJoinTime = (channel: Channel) => {
    const guild = getGuild(channel);

    return guild ? getGuildJoinTime(guild) : getSnowflakeTime(channel.id);
  };

  const getThreadStart = (thread: Channel) => {
    const { member, thread_metadata: metadata } = thread;
    const parent = getParent(thread);
    const joined = member?.join_timestamp ? Date.parse(member.join_timestamp) - JOIN_LEEWAY : 0;
    const changed = metadata?.archive_timestamp ? Date.parse(metadata.archive_timestamp) - 1 : 0;
    const start = Math.max(joined, changed) || getSnowflakeTime(thread.id) - 1;

    // Posts from before the user came to the server are worth reading too.
    return parent && isForum(parent) ? start : Math.max(start, getJoinTime(thread));
  };

  /** Without a read state, everything from before the user came is read. */
  const getLastReadId = (channel: Channel, readState: ReadState | undefined) => {
    if (readState?.lastReadId) {
      return readState.lastReadId;
    }

    return getSnowflakeAt(isThread(channel) ? getThreadStart(channel) : getJoinTime(channel));
  };

  const hasNewMessages = (channel: Channel, readState: ReadState | undefined) => {
    return Boolean(readState?.latestId) && isNewer(readState!.latestId, getLastReadId(channel, readState));
  };

  /** The channel or anything above it. */
  const isMutedAnywhere = (channel: Channel) => {
    const settings = getSettings(channel);
    const parent = isThread(channel) ? getParent(channel) : undefined;

    return (
      isMuted(settings) || isChannelMuted(channel, settings) || (parent ? isChannelMuted(parent, settings) : false)
    );
  };

  const canSeeContent = (channel: Channel) => {
    const isAllowed = currentUser.getState().user?.nsfw_allowed === true;

    return isAllowed || !isNsfwChannel(channel, getParent(channel), getGuild(channel));
  };

  /** Whether the user can read the channel, and it still changes. */
  const canTrack = (channel: Channel) => {
    if (
      isCategory(channel) ||
      isHiddenChannel(channel) ||
      hasChannelFlag(channel, ChannelFlags.IsGuildResourceChannel)
    ) {
      return false;
    }

    if (isThread(channel) && !isActiveThread(channel)) {
      return false;
    }

    return canSeeContent(channel) && permissions.canView(channel);
  };

  const wasVisitedRecently = ({ guild_id: guildId = '' }: Channel, { latestId, lastReadId }: ReadState) => {
    const dismissed = userSettings.getState().settings?.guilds?.guilds[guildId]?.guildRecentsDismissedAt;
    const dismissedAt = dismissed ? Number(dismissed.seconds) * SECOND : 0;
    const readAt = lastReadId ? getSnowflakeTime(lastReadId) : 0;

    return latestId !== null && readAt > Date.now() - RECENT_VISIT && readAt > dismissedAt;
  };

  /** Whether the lists say anything about the channel. */
  const isCounted = (channel: Channel, readState: ReadState) => {
    if (isPrivateChannel(channel)) {
      return !channel.is_message_request && !channel.is_spam;
    }

    if (isThread(channel)) {
      return channel.member !== undefined;
    }

    const settings = getSettings(channel);

    if (!isOptInActive(getGuild(channel), settings)) {
      return true;
    }

    const isQuiet = !readState.latestId || getSnowflakeTime(readState.latestId) < Date.now() - QUIET_AFTER;

    return (
      !isQuiet && (isOptedIn(channel, settings) || readState.mentionCount > 0 || wasVisitedRecently(channel, readState))
    );
  };

  return {
    getLastReadId,

    /** Whether there's something after the last read message, even in a channel that's muted or not shown. */
    hasNewMessages,

    isMutedAnywhere,

    /** Whether the user opened it in the last days, for a list that only has what they picked. */
    wasVisitedRecently: (channel: Channel, readState: ReadState | undefined) => {
      return readState !== undefined && wasVisitedRecently(channel, readState);
    },

    /** False for age-restricted channels when the user isn't old enough. */
    canSeeContent,

    /** Whether the user can read the channel, and it still changes. */
    canTrack,

    /** Whether the user is looking at the newest message, so that it's read as soon as it's there. */
    isBeingRead: (channelId: string, history: History | undefined, readState?: ReadState) => {
      const { isFocused, openIds, keptUnreadIds, coveredIds } = views.getState();
      const channel = channels.getState().channels[channelId];

      // Nobody is there to read it, even with the window in front.
      if (idle.getState().idleSince !== null) {
        return false;
      }

      if (!channel || !isFocused || !openIds.includes(channelId) || keptUnreadIds.includes(channelId)) {
        return false;
      }

      if (!canTrack(channel)) {
        return false;
      }

      // There's nothing to scroll to in a forum.
      if (isForum(channel)) {
        return true;
      }

      if (!history?.isLoaded || history.isLoading || coveredIds.includes(channelId)) {
        return false;
      }

      // Opening a post is enough, until the user follows it.
      const parent = getParent(channel);
      const isPost = parent !== undefined && isForum(parent);
      const isSeenOnOpen = isPost && (!channel.member || readState?.isSaved === false);

      return isSeenOnOpen || (history.isAtBottom && !history.hasMoreAfter);
    },

    /** A post that the user didn't open yet. `seenId` is the newest post from the last time they looked at the forum. */
    isNewPost: (post: Channel, readState: ReadState | undefined, seenId: string | null | undefined) => {
      const isSeen = readState?.isSaved || !isNewer(post.id, seenId);

      return !isSeen && isActiveThread(post) && getSnowflakeTime(post.id) > getJoinTime(post);
    },

    /** Whether marking the channel as read would change something. */
    needsRead: (channel: Channel, readState: ReadState | undefined) => {
      // Nobody ever wrote there, or it would have one.
      if (isPrivateChannel(channel) && !readState) {
        return false;
      }

      return canTrack(channel) && ((readState?.mentionCount ?? 0) > 0 || hasNewMessages(channel, readState));
    },

    /** Whether a server has new events that the user wants to know about. */
    hasUnreadEvents: (guildId: string, events: FeatureReadState | undefined) => {
      const settings = guildSettings.getState().settings[guildId];
      const guild = guilds.getState().guilds[guildId];

      if (!events?.latestId || !guild || isMuted(settings) || settings?.mute_scheduled_events) {
        return false;
      }

      return isNewer(events.latestId, events.lastReadId ?? getSnowflakeAt(getGuildJoinTime(guild)));
    },

    getUnread: (channel: Channel, readState: ReadState | undefined): ChannelUnread => {
      const isNew = hasNewMessages(channel, readState);

      // Most channels have nothing new, and the rest takes longer to find out.
      if (!readState || (!isNew && readState.mentionCount === 0)) {
        return NOTHING_UNREAD;
      }

      if (!canTrack(channel) || !isCounted(channel, readState)) {
        return NOTHING_UNREAD;
      }

      const settings = getSettings(channel);
      const { accountFlags } = guildSettings.getState();
      const isLoud = !isVocal(channel) && isUnreadOnEveryMessage(channel, settings, getGuild(channel), accountFlags);
      const isShown = isPrivateChannel(channel) || !isOptInActive(getGuild(channel), settings);

      return {
        hasNewMessages: isNew && !isVocal(channel),
        isUnread: isNew && isLoud,
        isUnreadInGuild: isNew && isLoud && !isMutedAnywhere(channel) && (isShown || isOptedIn(channel, settings)),
        mentionCount: readState.mentionCount,
        isLowImportance: isLowImportance(readState.flags),
      };
    },
  };
};
